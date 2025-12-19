# 使用指南 - 直接 require 混淆 JS 代码

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 导入混淆的 JS 代码

假设你有一个混淆的 JS 文件 `obfuscated.js`：

```javascript
const envLoader = require('./env-loader');

// 导入混淆代码
const env = envLoader.require('./obfuscated.js');

// 现在可以直接调用其中的函数了
const token = env.getToken();
const encrypted = env.encrypt('hello world');
```

## 使用方式

### 方式 1: 从文件导入（推荐）

```javascript
const envLoader = require('./env-loader');
const env = envLoader.require('./your-obfuscated.js');

// 调用函数
const result = env.yourFunction();
```

### 方式 2: 从代码字符串导入

```javascript
const envLoader = require('./env-loader');

const code = `
  (function() {
    window.getToken = function() {
      return 'token_' + Date.now();
    };
  })();
`;

const env = envLoader.loadBrowserJSFromCode(code);
const token = env.getToken();
```

## 调用方法

### 1. 直接调用（最简单）

```javascript
const env = envLoader.require('./obfuscated.js');

// 如果混淆代码中有 window.getToken 函数
const token = env.getToken();

// 如果混淆代码中有 window.CryptoLib 对象
const encrypted = env.CryptoLib.encrypt('data');
```

### 2. 使用 call 方法

```javascript
const env = envLoader.require('./obfuscated.js');

// 调用函数
const result = env.call('getToken');
const encrypted = env.call('encrypt', 'hello world');
const sign = env.call('calculateSign', { key: 'value' });
```

### 3. 使用 eval 方法（执行复杂代码）

```javascript
const env = envLoader.require('./obfuscated.js');

// 执行复杂代码
const result = env.eval(`
  {
    token: getToken(),
    encrypted: encrypt('data'),
    sign: calculateSign({ a: 1, b: 2 })
  }
`);
```

### 4. 使用 get 方法（获取变量）

```javascript
const env = envLoader.require('./obfuscated.js');

// 获取变量
const config = env.get('config');
const settings = env.get('settings');
```

## 实际应用示例

### 示例 1: 获取加密 Token

```javascript
const envLoader = require('./env-loader');

// 导入网站的加密 JS 文件
const env = envLoader.require('./encrypt.js');

// 调用获取 token 的函数
const token = env.getToken();
console.log('Token:', token);
```

### 示例 2: 加密数据

```javascript
const envLoader = require('./env-loader');
const env = envLoader.require('./crypto.js');

// 加密数据
const encrypted = env.encrypt('sensitive data');
console.log('Encrypted:', encrypted);

// 解密数据
const decrypted = env.decrypt(encrypted);
console.log('Decrypted:', decrypted);
```

### 示例 3: 计算签名

```javascript
const envLoader = require('./env-loader');
const env = envLoader.require('./sign.js');

// 计算签名
const params = {
  name: 'test',
  value: '123',
  timestamp: Date.now()
};

const sign = env.calculateSign(params);
console.log('Sign:', sign);
```

### 示例 4: 调用对象方法

```javascript
const envLoader = require('./env-loader');
const env = envLoader.require('./utils.js');

// 调用对象方法
const result = env.Utils.formatData({ key: 'value' });
const hash = env.Utils.hash('string');
```

### 示例 5: 完整流程

```javascript
const envLoader = require('./env-loader');

// 导入混淆代码
const env = envLoader.require('./obfuscated.js');

// 获取 token
const token = env.getToken();

// 准备参数
const params = {
  data: 'test',
  timestamp: Date.now()
};

// 计算签名
const sign = env.calculateSign(params);

// 加密数据
const encrypted = env.encrypt(JSON.stringify(params));

// 发送请求
const axios = require('axios');
axios.post('https://api.example.com/endpoint', {
  token: token,
  sign: sign,
  data: encrypted
});
```

## 访问浏览器环境

```javascript
const env = envLoader.require('./obfuscated.js');

// 访问 window 对象
console.log(env.window.navigator.userAgent);
console.log(env.window.navigator.platform);
console.log(env.window.navigator.webdriver); // false（已补环境）

// 访问 document
console.log(env.document.title);
```

## 注意事项

1. **文件路径**：使用相对路径或绝对路径，确保文件存在
2. **函数作用域**：混淆代码中的函数需要挂载到 `window` 对象上才能访问
3. **异步函数**：如果混淆代码中有异步函数，需要使用 `await` 或 `.then()`
4. **错误处理**：建议使用 try-catch 包裹调用代码

## 错误处理

```javascript
const envLoader = require('./env-loader');

try {
  const env = envLoader.require('./obfuscated.js');
  const result = env.getToken();
  console.log(result);
} catch (error) {
  console.error('错误:', error.message);
}
```

## 优势

- ✅ **简单直接**：就像使用普通的 require 一样
- ✅ **无需 HTTP**：不需要启动服务器
- ✅ **类型安全**：可以直接访问函数和变量
- ✅ **自动补环境**：自动补充浏览器对象，绕过检测
- ✅ **保持上下文**：代码在同一个环境中执行

