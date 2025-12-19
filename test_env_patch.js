// 测试补环境功能

const envLoader = require('./env-loader');

// 创建测试环境
const { window, document } = envLoader.createBrowserContext();
const navigator = window.navigator;
const screen = window.screen;


console.log('=== Navigator 对象检测 ===');
console.log('userAgent:', window.navigator.userAgent);
console.log('webdriver:', window.navigator.webdriver); // 应该是 false
console.log('vendor:', window.navigator.vendor);
console.log('platform:', window.navigator.platform);
console.log('languages:', window.navigator.languages);
console.log('language:', window.navigator.language);
console.log('hardwareConcurrency:', window.navigator.hardwareConcurrency);
console.log('deviceMemory:', window.navigator.deviceMemory);
console.log('maxTouchPoints:', window.navigator.maxTouchPoints);
console.log('cookieEnabled:', window.navigator.cookieEnabled);
console.log('plugins.length:', window.navigator.plugins.length);
console.log('mimeTypes.length:', window.navigator.mimeTypes.length);
console.log('onLine:', window.navigator.onLine);

console.log('\n=== Window 对象检测 ===');
console.log('chrome:', typeof window.chrome !== 'undefined');
console.log('outerWidth:', window.outerWidth);
console.log('outerHeight:', window.outerHeight);
console.log('innerWidth:', window.innerWidth);
console.log('innerHeight:', window.innerHeight);
console.log('devicePixelRatio:', window.devicePixelRatio);

console.log('\n=== Screen 对象检测 ===');
console.log('screen.width:', window.screen.width);
console.log('screen.height:', window.screen.height);
console.log('screen.availWidth:', window.screen.availWidth);
console.log('screen.availHeight:', window.screen.availHeight);
console.log('screen.colorDepth:', window.screen.colorDepth);
console.log('screen.pixelDepth:', window.screen.pixelDepth);

console.log('\n=== Document 对象检测 ===');
console.log('document.charset:', document.charset);
console.log('document.characterSet:', document.characterSet);
console.log('document.compatMode:', document.compatMode);

console.log('\n=== Canvas 指纹测试 ===');
try {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 50;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Test', 2, 15);
    const dataURL = canvas.toDataURL();
    console.log('Canvas toDataURL 长度:', dataURL.length);
    console.log('Canvas 指纹保护: 已应用');
  } else {
    console.log('Canvas 未启用: 需要安装 canvas 包 (npm install canvas)');
    console.log('提示: Canvas API 需要 canvas 包支持，但不影响其他功能');
  }
} catch (e) {
  if (e.message.includes('canvas npm package')) {
    console.log('Canvas 未启用: 需要安装 canvas 包 (npm install canvas)');
    console.log('提示: Canvas API 需要 canvas 包支持，但不影响其他功能');
  } else {
    console.log('Canvas 测试失败:', e.message);
  }
}

console.log('\n=== WebGL 指纹测试 ===');
try {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (gl) {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      console.log('WebGL Vendor:', vendor);
      console.log('WebGL Renderer:', renderer);
      console.log('WebGL 指纹保护: 已应用');
    } else {
      console.log('WebGL debug_renderer_info 扩展不可用');
    }
  } else {
    console.log('WebGL 未启用: 需要安装 canvas 包 (npm install canvas)');
    console.log('提示: WebGL API 需要 canvas 包支持，但不影响其他功能');
  }
} catch (e) {
  if (e.message.includes('canvas npm package')) {
    console.log('WebGL 未启用: 需要安装 canvas 包 (npm install canvas)');
    console.log('提示: WebGL API 需要 canvas 包支持，但不影响其他功能');
  } else {
    console.log('WebGL 测试失败:', e.message);
  }
}

console.log('\n=== Function/Object 检测测试 ===');
console.log('Function.toString:', Function.prototype.toString.toString());
console.log('eval.toString:', eval.toString());
console.log('Object.getOwnPropertyNames(navigator) 包含 webdriver:',
  Object.getOwnPropertyNames(navigator).includes('webdriver'));

console.log('\n=== Performance API 测试 ===');
if (window.performance && window.performance.memory) {
  console.log('performance.memory:', window.performance.memory);
}

console.log('\n=== Storage API 测试 ===');
console.log('localStorage 存在:', typeof window.localStorage !== 'undefined');
console.log('sessionStorage 存在:', typeof window.sessionStorage !== 'undefined');
if (window.localStorage) {
  window.localStorage.setItem('test', 'value');
  console.log('localStorage.getItem("test"):', window.localStorage.getItem('test'));
}

console.log('\n=== Date 时间戳测试 ===');
const date1 = new Date();
const date2 = new Date();
console.log('Date.now():', Date.now());
console.log('new Date():', date1.toString());

console.log('\n=== Notification API 测试 ===');
console.log('Notification 存在:', typeof window.Notification !== 'undefined');
if (window.Notification) {
  console.log('Notification.permission:', window.Notification.permission);
}

console.log('\n=== Navigator API 测试 ===');
if (window.navigator.getBattery) {
  window.navigator.getBattery().then(battery => {
    console.log('Battery charging:', battery.charging);
    console.log('Battery level:', battery.level);
  }).catch(e => console.log('getBattery 失败:', e.message));
}

if (window.navigator.connection) {
  console.log('Connection effectiveType:', window.navigator.connection.effectiveType);
  console.log('Connection rtt:', window.navigator.connection.rtt);
}

console.log('\n=== Navigator 更多属性测试 ===');
console.log('product:', window.navigator.product);
console.log('productSub:', window.navigator.productSub);
console.log('vendorSub:', window.navigator.vendorSub);
console.log('credentials 存在:', typeof window.navigator.credentials !== 'undefined');
console.log('serviceWorker 存在:', typeof window.navigator.serviceWorker !== 'undefined');
console.log('storage 存在:', typeof window.navigator.storage !== 'undefined');
console.log('geolocation 存在:', typeof window.navigator.geolocation !== 'undefined');
console.log('clipboard 存在:', typeof window.navigator.clipboard !== 'undefined');

console.log('\n=== Window 更多属性测试 ===');
console.log('window.name:', window.name);
console.log('window.history.length:', window.history.length);
console.log('window.locationbar:', window.locationbar);
console.log('window.menubar:', window.menubar);
console.log('window.toolbar:', window.toolbar);
console.log('window.frameElement:', window.frameElement);
console.log('window.opener:', window.opener);
console.log('window.parent === window:', window.parent === window);
console.log('window.top === window:', window.top === window);
console.log('window.self === window:', window.self === window);

console.log('\n=== Screen 更多属性测试 ===');
console.log('screen.orientation 存在:', typeof window.screen.orientation !== 'undefined');
if (window.screen.orientation) {
  console.log('screen.orientation.type:', window.screen.orientation.type);
}
console.log('screen.availLeft:', window.screen.availLeft);
console.log('screen.availTop:', window.screen.availTop);

console.log('\n=== Document 更多属性测试 ===');
console.log('document.domain:', document.domain);
console.log('document.referrer:', document.referrer);
console.log('document.URL:', document.URL);
console.log('document.readyState:', document.readyState);
console.log('document.lastModified:', document.lastModified);
console.log('document.defaultView === window:', document.defaultView === window);
if (document.documentElement) {
  console.log('document.documentElement.clientWidth:', document.documentElement.clientWidth);
  console.log('document.documentElement.clientHeight:', document.documentElement.clientHeight);
}

console.log('\n=== 环境一致性测试 ===');
console.log('userAgent 和 appVersion 一致:',
  window.navigator.userAgent.includes(window.navigator.appVersion.split(' ')[0]) ||
  window.navigator.appVersion.includes('Chrome'));
console.log('window.navigator === navigator:', window.navigator === navigator);
console.log('document.defaultView.navigator === navigator:',
  document.defaultView ? document.defaultView.navigator === navigator : 'N/A');

console.log('\n=== API 补充测试 ===');
console.log('window.matchMedia 存在:', typeof window.matchMedia !== 'undefined');
console.log('window.getComputedStyle 存在:', typeof window.getComputedStyle !== 'undefined');
console.log('window.crypto 存在:', typeof window.crypto !== 'undefined');
if (window.crypto) {
  console.log('window.crypto.getRandomValues 存在:', typeof window.crypto.getRandomValues === 'function');
  console.log('window.crypto.randomUUID 存在:', typeof window.crypto.randomUUID === 'function');
  console.log('window.crypto.subtle 存在:', typeof window.crypto.subtle !== 'undefined');
}

console.log('\n=== 指纹保护测试 ===');
const testObj = { a: 1, b: 2 };
console.log('Object.keys(navigator) 包含 webdriver:', Object.keys(navigator).includes('webdriver'));
console.log('Object.getOwnPropertyNames(navigator) 包含 webdriver:',
  Object.getOwnPropertyNames(navigator).includes('webdriver'));
console.log('navigator.hasOwnProperty("webdriver"):', navigator.hasOwnProperty('webdriver'));


console.log('\n=== Audio API 测试 ===');
const AudioContext = window.AudioContext || window.webkitAudioContext;
console.log('AudioContext 存在:', !!AudioContext);
if (AudioContext) {
  try {
    const ctx = new AudioContext();
    console.log('AudioContext 创建成功 state:', ctx.state);
    const analyser = ctx.createAnalyser();
    console.log('createAnalyser 成功:', !!analyser);
    ctx.close();
  } catch (e) {
    console.log('AudioContext 测试失败:', e.message);
  }
}

console.log('\n=== WebRTC 测试 ===');
console.log('RTCPeerConnection 存在:', typeof window.RTCPeerConnection !== 'undefined');
if (window.RTCPeerConnection) {
  try {
    const pc = new window.RTCPeerConnection();
    console.log('RTCPeerConnection 创建成功:', !!pc);
    pc.close();
  } catch (e) {
    console.log('RTCPeerConnection 创建失败:', e.message);
  }
}

console.log('\n=== MediaDevices 测试 ===');
if (navigator.mediaDevices) {
  console.log('enumerateDevices 存在:', typeof navigator.mediaDevices.enumerateDevices === 'function');
  navigator.mediaDevices.enumerateDevices().then(devices => {
    console.log('设备列表长度:', devices.length);
    devices.forEach(d => console.log(` - kind: ${d.kind}, label: ${d.label}`));
  }).catch(e => console.log('enumerateDevices 失败:', e.message));
} else {
  console.log('navigator.mediaDevices 不存在');
}

console.log('\n=== 几何测量测试 ===');
const div = document.createElement('div');
document.body.appendChild(div);
const rect = div.getBoundingClientRect();
console.log('getBoundingClientRect:', JSON.stringify(rect));
console.log('rect.width > 0:', rect.width > 0);
console.log('rect.height > 0:', rect.height > 0);


console.log('\n=== MediaDevices Debug ===');
const desc = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
console.log('navigator.mediaDevices descriptor:', desc ? JSON.stringify(desc) : 'undefined');
const protoDesc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(navigator), 'mediaDevices');
console.log('Navigator.prototype.mediaDevices descriptor:', protoDesc ? JSON.stringify(protoDesc) : 'undefined');

console.log('\n=== Speech API 测试 ===');
console.log('speechSynthesis 存在:', typeof window.speechSynthesis !== 'undefined');
console.log('SpeechSynthesisUtterance 存在:', typeof window.SpeechSynthesisUtterance !== 'undefined');

console.log('\n=== WebGL2 测试 ===');
try {
  const canvas = document.createElement('canvas');
  const gl2 = canvas.getContext('webgl2');
  console.log('WebGL2 上下文存在:', !!gl2);
} catch (e) {
  console.log('WebGL2 测试失败:', e.message);
}

console.log('\n=== Worker 测试 ===');
console.log('Worker 存在:', typeof window.Worker !== 'undefined');

console.log('\n=== 所有检测点测试完成 ===');

