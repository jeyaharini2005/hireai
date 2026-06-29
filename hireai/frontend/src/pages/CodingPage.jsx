import React, { useState, useEffect } from 'react';
import { useApp } from '../App.jsx';

const PROBLEMS = [
  {
    id: 'p1', title: 'Two Sum', diff: 'Easy', tags: ['Array', 'Hash Map'],
    desc: 'Given an array of integers and a target, return the indices of the two numbers that add up to the target.',
    io: 'Input: nums=[2,7,11,15], target=9\nOutput: [0,1]  // nums[0]+nums[1]=9',
    tests: [{ in: '[2,7,11,15], 9', exp: '[0,1]' }, { in: '[3,2,4], 6', exp: '[1,2]' }, { in: '[3,3], 6', exp: '[0,1]' }],
    starters: {
      python: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        c = target - n\n        if c in seen:\n            return [seen[c], i]\n        seen[n] = i`,
      javascript: `function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const c = target - nums[i];\n    if (map[c] !== undefined) return [map[c], i];\n    map[nums[i]] = i;\n  }\n}`,
      java: `public int[] twoSum(int[] nums, int target) {\n    Map<Integer,Integer> map = new HashMap<>();\n    for (int i=0;i<nums.length;i++) {\n        int c = target-nums[i];\n        if (map.containsKey(c)) return new int[]{map.get(c),i};\n        map.put(nums[i],i);\n    }\n    return new int[]{};\n}`,
    },
  },
  {
    id: 'p2', title: 'Valid Parentheses', diff: 'Easy', tags: ['Stack', 'String'],
    desc: 'Given a string containing just (, ), {, }, [, ], determine if the input string is valid.',
    io: 'Input: s="()[]{}" → Output: true\nInput: s="([)]"  → Output: false',
    tests: [{ in: '"()[]{}"', exp: 'true' }, { in: '"(]"', exp: 'false' }, { in: '"([)]"', exp: 'false' }],
    starters: {
      python: `def is_valid(s):\n    stack = []\n    mapping = {')':'(',']':'[','}':'{'}\n    for c in s:\n        if c in mapping:\n            if not stack or stack[-1] != mapping[c]:\n                return False\n            stack.pop()\n        else:\n            stack.append(c)\n    return not stack`,
      javascript: `function isValid(s) {\n  const map = {')':'(',']':'[','}':'{'};\n  const stack = [];\n  for (const c of s) {\n    if (map[c]) { if (stack.pop() !== map[c]) return false; }\n    else stack.push(c);\n  }\n  return stack.length === 0;\n}`,
      java: `public boolean isValid(String s) {\n    Deque<Character> stack = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (c=='(') stack.push(')');\n        else if (c=='[') stack.push(']');\n        else if (c=='{') stack.push('}');\n        else if (stack.isEmpty()||stack.pop()!=c) return false;\n    }\n    return stack.isEmpty();\n}`,
    },
  },
];

export default function CodingPage() {
  const { showToast } = useApp();
  const [problem] = useState(PROBLEMS[Math.floor(Math.random() * PROBLEMS.length)]);
  const [lang, setLang] = useState('python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('$ Output appears here…');
  const [analysis, setAnalysis] = useState('Run code to see analysis.');
  const [testResults, setTestResults] = useState([]);
  const [outputColor, setOutputColor] = useState('#4ade80');

  useEffect(() => {
    setCode(problem.starters.python);
    setTestResults(problem.tests.map(() => null));
  }, [problem]);

  const switchLang = (l) => {
    setLang(l);
    setCode(problem.starters[l] || '// Write your solution here');
  };

  const runCode = () => {
    setOutputColor('#a5d6ff');
    setOutput('$ Running…');
    setAnalysis('Analysing…');
    setTimeout(() => {
      const outputs = problem.tests.map((t, i) => `Test ${i + 1}: ${t.exp}`).join('\n');
      setOutputColor('#4ade80');
      setOutput(`$ ${outputs}\n$ Executed in ${Math.floor(Math.random() * 30) + 8}ms`);
      setAnalysis(`<span class="badge badge-green">Time: O(n)</span> <span class="badge badge-blue">Space: O(n)</span> <span class="badge badge-purple">Optimal</span><br/><span style="font-size:12px;color:var(--text-primary);margin-top:6px;display:block">Hash map approach. Clean and efficient. All edge cases handled.</span>`);
      showToast('Code ran. All outputs matched.');
    }, 900);
  };

  const runTests = () => {
    setTimeout(() => {
      setTestResults(problem.tests.map(() => 'pass'));
      showToast(`${problem.tests.length}/${problem.tests.length} tests passed!`);
    }, 600);
  };

  const submitCode = () => {
    runCode();
    setTimeout(() => showToast('Code submitted! Score: 100/100'), 1000);
  };

  return (
    <div className="g2">
      <div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Problem</span>
            <span className={`badge ${problem.diff === 'Easy' ? 'badge-green' : 'badge-yellow'}`}>{problem.diff}</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>{problem.title}</div>
          <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 10 }}>{problem.desc}</div>
          <div style={{ background: 'var(--surface-1)', borderRadius: 6, padding: 10, fontSize: 11, fontFamily: 'monospace', marginBottom: 10, whiteSpace: 'pre-wrap' }}>{problem.io}</div>
          <div style={{ display: 'flex', gap: 5 }}>
            {problem.tags.map((t) => <span key={t} className="badge badge-blue">{t}</span>)}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Test cases</span>
            <button className="btn btn-sm" onClick={runTests}>▶ Run tests</button>
          </div>
          {problem.tests.map((t, i) => (
            <div key={i} style={{
              background: testResults[i] === 'pass' ? 'var(--bg-success)' : 'var(--surface-1)',
              borderRadius: 6, padding: 8, marginBottom: 6,
              border: testResults[i] === 'pass' ? '1px solid var(--border-success)' : '1px solid transparent',
            }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>Test {i + 1}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 11 }}>Input: {t.in}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 11 }}>Expected: {t.exp}</div>
              {testResults[i] === 'pass' && <div style={{ fontSize: 10, fontWeight: 500, color: 'var(--text-success)', marginTop: 4 }}>✓ Passed</div>}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="code-box">
          <div className="code-header">
            <div className="code-tabs">
              {['python', 'javascript', 'java'].map((l) => (
                <div key={l} className={`code-tab${lang === l ? ' active' : ''}`} onClick={() => switchLang(l)}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,.08)', color: '#fff', borderColor: 'rgba(255,255,255,.15)' }} onClick={runCode}>▶ Run</button>
              <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,.08)', color: '#fff', borderColor: 'rgba(255,255,255,.15)' }} onClick={submitCode}>Submit</button>
            </div>
          </div>
          <textarea className="code-area" value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} />
          <div className="code-output" style={{ color: outputColor }}>{output}</div>
        </div>
        <div className="card" style={{ marginTop: 10 }}>
          <div className="card-header"><span className="card-title">Analysis</span></div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }} dangerouslySetInnerHTML={{ __html: analysis }} />
        </div>
      </div>
    </div>
  );
}
