// 测试文件：创建一个测试用的混淆 JS 文件

const fs = require('fs');

// 创建一个测试用的混淆 JS 代码
const testCode = `
  // 测试用的混淆代码
  (function() {
    'use strict';
    
    // 模拟一个加密函数
    window.encryptData = function(data) {
      if (!data) return '';
      return btoa(encodeURIComponent(data));
    };
    
    // 模拟一个解密函数
    window.decryptData = function(encrypted) {
      if (!encrypted) return '';
      try {
        return decodeURIComponent(atob(encrypted));
      } catch (e) {
        return '';
      }
    };
    
    // 模拟一个签名函数
    window.generateSign = function(params) {
      const keys = Object.keys(params).sort();
      return keys.map(k => k + '=' + params[k]).join('&') + '&key=secret';
    };
    
    // 模拟一个 Token 生成函数
    window.getAccessToken = function() {
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 15);
      return btoa(timestamp + '_' + random);
    };
    
    // 模拟一个工具对象
    window.Utils = {
      formatDate: function(timestamp) {
        return new Date(timestamp).toISOString();
      },
      hash: function(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return hash.toString();
      }
    };
  })();
`;

// 保存到文件
fs.writeFileSync('./test-obfuscated.js', testCode, 'utf8');
console.log('测试文件已创建: test-obfuscated.js');

// 测试加载
const envLoader = require('./env-loader');
const env = envLoader.require('./test-obfuscated.js');

console.log('\n测试调用:');
console.log('加密:', env.encryptData('hello world'));
console.log('解密:', env.decryptData(env.encryptData('hello world')));
console.log('签名:', env.generateSign({ name: 'test', value: '123' }));
console.log('Token:', env.getAccessToken());
console.log('格式化日期:', env.Utils.formatDate(Date.now()));
console.log('Hash:', env.Utils.hash('test string'));

