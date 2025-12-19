// 使用示例：直接在 Node.js 中 require 混淆的 JS 代码

const envLoader = require('./env-loader');

// 方式 1: 使用自定义 require（推荐）
// const env = envLoader.require('./obfuscated.js');

// 方式 2: 使用 loadBrowserJS
// const env = envLoader.loadBrowserJS('./obfuscated.js');

// 方式 3: 从代码字符串加载
const obfuscatedCode = `
  // 这是混淆后的代码示例
  (function() {
    window.getToken = function() {
      return 'token_' + Date.now();
    };
    
    window.encrypt = function(data) {
      return btoa(data);
    };
    
    window.calculateSign = function(params) {
      return Object.keys(params).sort().map(k => k + params[k]).join('');
    };
    
    window.CryptoLib = {
      encrypt: function(text) {
        return btoa(text + '_encrypted');
      },
      decrypt: function(encrypted) {
        return atob(encrypted).replace('_encrypted', '');
      }
    };
  })();
`;

const env = envLoader.loadBrowserJSFromCode(obfuscatedCode);

// 示例 1: 直接调用函数
console.log('=== 示例 1: 直接调用函数 ===');
try {
  const token = env.getToken();
  console.log('Token:', token);
} catch (error) {
  console.error('错误:', error.message);
}

// 示例 2: 使用 call 方法
console.log('\n=== 示例 2: 使用 call 方法 ===');
try {
  const encrypted = env.call('encrypt', 'hello world');
  console.log('加密结果:', encrypted);
} catch (error) {
  console.error('错误:', error.message);
}

// 示例 3: 调用对象方法
console.log('\n=== 示例 3: 调用对象方法 ===');
try {
  const encrypted = env.CryptoLib.encrypt('sensitive data');
  console.log('加密:', encrypted);
  
  const decrypted = env.CryptoLib.decrypt(encrypted);
  console.log('解密:', decrypted);
} catch (error) {
  console.error('错误:', error.message);
}

// 示例 4: 使用 eval 执行复杂代码
console.log('\n=== 示例 4: 使用 eval ===');
try {
  const result = env.eval(`
    {
      token: getToken(),
      encrypted: encrypt('test'),
      sign: calculateSign({ a: 1, b: 2 })
    }
  `);
  console.log('执行结果:', result);
} catch (error) {
  console.error('错误:', error.message);
}

// 示例 5: 访问 window 对象
console.log('\n=== 示例 5: 访问 window 对象 ===');
console.log('User-Agent:', env.window.navigator.userAgent);
console.log('Platform:', env.window.navigator.platform);
console.log('Webdriver:', env.window.navigator.webdriver);

// 示例 6: 从文件加载（如果有文件）
console.log('\n=== 示例 6: 从文件加载 ===');
console.log('使用方法:');
console.log('  const env = require("./env-loader").require("./your-obfuscated.js");');
console.log('  const result = env.yourFunction();');

