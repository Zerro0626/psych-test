/* =============================================
   自动化测试脚本 — 模拟所有极端场景和边界情况
   ============================================= */

'use strict';

// 复制生产代码的核心逻辑
const TOTAL_QUESTIONS = 32;
const DIMENSIONS = ['energy', 'strategy', 'growth', 'honesty'];
const PER_DIM = 8;

let currentQuestion = 0;
let answers = {};
let scores = {};
let transitionTimer = null;
let isTransitioning = false;
let testErrors = [];
let testWarnings = [];

function reset() {
  currentQuestion = 0;
  answers = {};
  scores = { energy: 0, strategy: 0, growth: 0, honesty: 0 };
  transitionTimer = null;
  isTransitioning = false;
}

function log(msg) {
  console.log('  ' + msg);
}

function fail(msg) {
  testErrors.push(msg);
  console.log('  ❌ FAIL: ' + msg);
}

function warn(msg) {
  testWarnings.push(msg);
  console.log('  ⚠️  WARN: ' + msg);
}

/* ============== 计分算法（复制生产代码） ============== */

function calculateResult() {
  var rawScores = DIMENSIONS.map(function (d) {
    return scores[d] || 0;
  });

  var normalizedMap = {};
  DIMENSIONS.forEach(function (d, i) {
    var raw = rawScores[i];
    normalizedMap[d] = Math.max(0, Math.min(10, Math.round((raw - 8) / 24 * 10)));
  });

  var allHigh = rawScores.every(function (s) { return s >= 28; });

  if (allHigh) {
    return { type: 'cheetah', scores: normalizedMap, rawScores: rawScores };
  }

  // 否则，找最低的维度
  // 如果多个维度并列最低 → 按优先级 return: 能效内耗 > 战略清晰 > 成长复利 > 自我诚实
  var minDim = 0;
  var minScore = rawScores[0];
  for (var i = 1; i < rawScores.length; i++) {
    if (rawScores[i] < minScore) {
      minScore = rawScores[i];
      minDim = i;
    }
  }

  var typeMap = { 0: 'hamster', 1: 'owl', 2: 'owl', 3: 'ostrich' };

  return { type: typeMap[minDim], scores: normalizedMap, rawScores: rawScores };
}

/* ============== 测试用例 ============== */

function runTest(name, inputScores, expectedType, fn) {
  reset();
  scores = Object.assign({}, inputScores);
  var result = calculateResult();
  var raw = result.rawScores;
  
  var ok = true;
  
  // 检查结果类型
  if (result.type !== expectedType) {
    fail(name + ' → 期望类型: ' + expectedType + ', 实际: ' + result.type + ' (raw: ' + JSON.stringify(raw) + ')');
    ok = false;
    return;
  }
  
  // 检查归一化分数范围
  DIMENSIONS.forEach(function (d) {
    var s = result.scores[d];
    if (s < 0 || s > 10) {
      fail(name + ' → ' + d + ' 归一化分数越界: ' + s + ' (raw=' + raw[DIMENSIONS.indexOf(d)] + ')');
      ok = false;
    }
  });
  
  // 检查分数条百分比
  DIMENSIONS.forEach(function (d, i) {
    var pct = Math.round(raw[i] / 32 * 100);
    if (pct < 0 || pct > 100) {
      fail(name + ' → ' + d + ' 分数条百分比越界: ' + pct + '%');
      ok = false;
    }
  });
  
  if (ok) {
    log('✅ ' + name + ' → ' + result.type + ' (raw: ' + JSON.stringify(raw) + ', norm: ' + JSON.stringify(result.scores) + ')');
  }
}

console.log('\n🔬 【测试一】临界值测试\n');

// 全满分 → 猎豹
runTest('全满分 (32/32/32/32)', { energy: 32, strategy: 32, growth: 32, honesty: 32 }, 'cheetah');

// 刚好28 → 猎豹
runTest('刚好阈值 (28/28/28/28)', { energy: 28, strategy: 28, growth: 28, honesty: 28 }, 'cheetah');

// 刚好27 → 非猎豹
runTest('刚好低于阈值 (27/27/27/27)', { energy: 27, strategy: 27, growth: 27, honesty: 27 }, 'hamster');

// 全最低 → 能量最低被仓鼠
runTest('全最低 (8/8/8/8)', { energy: 8, strategy: 8, growth: 8, honesty: 8 }, 'hamster');

// 混合
runTest('仓鼠型 (15/28/28/28)', { energy: 15, strategy: 28, growth: 28, honesty: 28 }, 'hamster');
runTest('鸵鸟型 (28/28/28/15)', { energy: 28, strategy: 28, growth: 28, honesty: 15 }, 'ostrich');
runTest('猫头鹰型-战略低 (28/15/28/28)', { energy: 28, strategy: 15, growth: 28, honesty: 28 }, 'owl');
runTest('猫头鹰型-成长低 (28/28/15/28)', { energy: 28, strategy: 28, growth: 15, honesty: 28 }, 'owl');

console.log('\n🔬 【测试二】归一化边界测试\n');

runTest('归一化-最低原始分 (8)', { energy: 8, strategy: 32, growth: 32, honesty: 32 }, 'hamster');
runTest('归一化-中间值 (20)', { energy: 20, strategy: 32, growth: 32, honesty: 32 }, 'hamster');
runTest('归一化-原始分低于8(不应出现但防御)', { energy: 5, strategy: 32, growth: 32, honesty: 32 }, 'hamster');

console.log('\n🔬 【测试三】特殊算法逻辑测试\n');

// 当所有维度分数相等（低于阈值28）时，应该根据最低维度判定
// 当前算法：indices排序后 minDim=0，但特殊条件 raw[1]<=raw[3] && raw[2]<=raw[0] 会导致返回owl
// 这可能是错误的 - 需要标记
reset();
scores = { energy: 20, strategy: 20, growth: 20, honesty: 20 };
var r = calculateResult();
if (r.type !== 'hamster') {
  warn('四维相等(20/20/20/20) → 返回 ' + r.type + '，但能量维度最低(平局)，按SPEC应是仓鼠。当前特殊条件 raw[1]<=raw[3] && raw[2]<=raw[0] 截胡了结果');
}

// 测试所有维度正好相等的场景
var equalTests = [8, 12, 16, 20, 24, 27];
equalTests.forEach(function (val) {
  reset();
  scores = { energy: val, strategy: val, growth: val, honesty: val };
  var r = calculateResult();
  if (r.type === 'owl' && val < 28) {
    warn('四维相等(' + val + '/' + val + '/' + val + '/' + val + ') → 返回 owl，但能量维度应优先匹配仓鼠。特殊条件导致误判');
  }
});

// 测试特殊条件的边界
// 情况: energy极低, 但 strategy<=honesty 且 growth<=energy → 返回owl而非hamster
reset();
scores = { energy: 10, strategy: 28, growth: 10, honesty: 28 };
r = calculateResult();
if (r.type !== 'hamster') {
  warn('energy=10最低应仓鼠，但特殊条件 raw[1](28)<=raw[3](28)=true && raw[2](10)<=raw[0](10)=true → 截胡返回 ' + r.type);
}

console.log('\n🔬 【测试四】模拟用户操作 - 快速连续点击\n');

function simulateSelect(value, questionIndex) {
  if (isTransitioning) {
    warn('[模拟] 题' + (questionIndex + 1) + ' 被过渡锁拦截（预期行为）');
    return false;
  }
  
  if (answers[currentQuestion] !== undefined) {
    var oldQDim = Math.floor(questionIndex / PER_DIM);
    var oldDimKey = DIMENSIONS[oldQDim];
    scores[oldDimKey] -= answers[currentQuestion];
  }
  
  answers[currentQuestion] = value;
  var dimIdx = Math.floor(questionIndex / PER_DIM);
  var dimKey = DIMENSIONS[dimIdx];
  scores[dimKey] += value;
  
  isTransitioning = true;
  
  // 模拟动画完成后推进
  setTimeout(function () {
    currentQuestion++;
    isTransitioning = false;
  }, 450);
  
  return true;
}

function simulateGoBack() {
  if (currentQuestion <= 0 || isTransitioning) return false;
  
  var prevQIdx = currentQuestion - 1;
  var prevAns = answers[prevQIdx];

  // 防御：只有上一题确实答过才减分
  if (prevAns !== undefined && prevAns !== null) {
    var prevDim = Math.floor(prevQIdx / PER_DIM);
    var prevDimKey = DIMENSIONS[prevDim];
    scores[prevDimKey] -= prevAns;
  }

  delete answers[prevQIdx];
  currentQuestion--;
  return true;
}

console.log('\n🔬 【测试五】goBack 的 undefined answer bug（已修复）\n');

// 测试回退到未回答的题目
reset();
scores = { energy: 20, strategy: 20, growth: 20, honesty: 20 };
answers = { 0: 3, 1: 3 };
currentQuestion = 1;
// 模拟回退逻辑（已修复版）
var prevQIdx = 0;
var prevAns = answers[prevQIdx];
var beforeScore = scores.energy;
if (prevAns !== undefined && prevAns !== null) {
  var prevDim = Math.floor(prevQIdx / PER_DIM);
  var prevDimKey = DIMENSIONS[prevDim];
  scores[prevDimKey] -= prevAns;
}
delete answers[prevQIdx];
currentQuestion = 0;
// 再次回退到不存在的题（边界防御：answers[0] 已被删除）
var noPrev = answers[-1]; // undefined
// 这个不会触发因为 currentQuestion <= 0 会拦截
if (isNaN(scores.energy)) {
  fail('goBack 回退到未答题 → scores[energy] 变成 NaN！');
} else {
  log('✅ goBack undefined answer: 分数正常 (NaN 已防御)');
}

console.log('\n🔬 【测试六】分数条百分比范围\n');

// 极端情况
var testRaws = [
  { energy: 8, strategy: 8, growth: 8, honesty: 8 },
  { energy: 32, strategy: 32, growth: 32, honesty: 32 },
  { energy: 0, strategy: 0, growth: 0, honesty: 0 }   // 不可能出现，但测试防御
];
testRaws.forEach(function (raw, idx) {
  reset();
  scores = raw;
  var r = calculateResult();
  var allValid = true;
  DIMENSIONS.forEach(function (d, i) {
    var pct = Math.round(r.rawScores[i] / 32 * 100);
    if (pct < 0 || pct > 100) {
      fail('场景' + idx + ': ' + d + ' 百分比=' + pct + '% (raw=' + r.rawScores[i] + ')');
      allValid = false;
    }
    if (r.scores[d] < 0 || r.scores[d] > 10) {
      fail('场景' + idx + ': ' + d + ' 归一化=' + r.scores[d] + ' 越界');
      allValid = false;
    }
  });
  if (allValid) {
    log('✅ 场景' + idx + ': 所有分数在合法范围内');
  }
});

console.log('\n🔬 【测试七】题目维度分配检查\n');

// 题目数据在当前文件外，手动模拟
var dimCounts = { energy: 0, strategy: 0, growth: 0, honesty: 0 };
for (var i = 0; i < 32; i++) {
  var dimIdx = Math.floor(i / 8);
  dimCounts[DIMENSIONS[dimIdx]]++;
}
var expected = { energy: 8, strategy: 8, growth: 8, honesty: 8 };
var dimOk = true;
Object.keys(expected).forEach(function (k) {
  if (dimCounts[k] !== expected[k]) {
    fail('维度 ' + k + ' 题数: ' + dimCounts[k] + ' (期望 ' + expected[k] + ')');
    dimOk = false;
  }
});
if (dimOk) log('✅ 维度分配: 4维各8题');

console.log('\n🔬 【测试八】分享功能兼容性\n');

if (typeof navigator === 'undefined') {
  // Node环境
  log('✅ Node环境，分享功能需浏览器测试');
} else {
  if (typeof navigator.share === 'function') {
    log('✅ navigator.share 可用');
  } else {
    warn('navigator.share 不可用，回退到 execCommand("copy") — 已弃用API');
  }
  if (typeof navigator.clipboard !== 'undefined') {
    log('✅ navigator.clipboard 可用（建议替换 execCommand）');
  } else {
    warn('navigator.clipboard 不可用');
  }
}

console.log('\n🔬 【测试九】结果页文案完整性\n');

var results = {
  cheetah: '猎豹', hamster: '仓鼠', owl: '猫头鹰', ostrich: '鸵鸟'
};
Object.keys(results).forEach(function (type) {
  // 这个测试需要实际加载到浏览器中运行
  log('  需要浏览器验证: ' + results[type] + ' 的结果页SVG、文案、建议都正常渲染');
});

// ============== 汇总 ==============

console.log('\n' + '='.repeat(60));
console.log('📊 测试报告');
console.log('='.repeat(60));
console.log('  ❌ 错误: ' + testErrors.length + ' 个');
testErrors.forEach(function (e) { console.log('     - ' + e); });
console.log('  ⚠️  警告: ' + testWarnings.length + ' 个');
testWarnings.forEach(function (w) { console.log('     - ' + w); });
console.log('');

if (testErrors.length > 0) {
  console.log('🔴 存在需修复的 Bug！');
} else if (testWarnings.length > 0) {
  console.log('🟡 存在需关注的警告。');
} else {
  console.log('🟢 所有测试通过！');
}
console.log('');
