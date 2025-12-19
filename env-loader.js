const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/**
 * 补环境脚本 - 完善的检测点补充
 * Redesigned for robustness and better evasion.
 */
const envPatchScript = `
  (function() {
    'use strict';
    
    // ========== 工具函数 ==========
    
    /**
     * 安全地定义属性，如果报错则忽略
     */
    function safeDefineProperty(obj, prop, descriptor) {
      try {
        Object.defineProperty(obj, prop, descriptor);
      } catch (e) {
        // console.warn(\`[EnvPatch] Failed to define property \${prop}: \${e.message}\`);
      }
    }

    /**
     * 模拟原生函数 toString
     */
    function mockNativeToString(func, name) {
      const nativeString = \`function \${name || func.name || ''}() { [native code] }\`;
      try {
        Object.defineProperty(func, 'toString', {
          value: function() {
            return nativeString;
          },
          configurable: true,
          writable: true
        });
        // 保护 toString 本身
        Object.defineProperty(func.toString, 'toString', {
          value: function() {
            return 'function toString() { [native code] }';
          },
          configurable: true,
          writable: true
        });
      } catch (e) {}
    }

    // ========== Navigator 对象补充 ==========
    
    const NavigatorMocks = {
      webdriver: { get: () => false, enumerable: false },
      userAgent: { get: () => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      vendor: { get: () => 'Google Inc.' },
      appVersion: { get: () => '5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      appName: { get: () => 'Netscape' },
      appCodeName: { get: () => 'Mozilla' },
      platform: { get: () => 'MacIntel' },
      languages: { get: () => ['zh-CN', 'zh', 'en-US', 'en'] },
      language: { get: () => 'zh-CN' },
      hardwareConcurrency: { get: () => 8 },
      deviceMemory: { get: () => 8 },
      maxTouchPoints: { get: () => 0 },
      cookieEnabled: { get: () => true },
      doNotTrack: { get: () => null },
      onLine: { get: () => true },
      product: { get: () => 'Gecko' },
      productSub: { get: () => '20030107' },
      vendorSub: { get: () => '' },
      javaEnabled: { value: () => false },
      pdfViewerEnabled: { get: () => true }, // Chrome specific
      devicePixelRatio: { get: () => 1 } // Moved from window in some browsers, but mostly on window
    };

    // 应用 Navigator 属性
    for (const [prop, desc] of Object.entries(NavigatorMocks)) {
      if (typeof desc.value === 'function') {
        mockNativeToString(desc.value, prop);
      }
      safeDefineProperty(navigator, prop, {
        configurable: true,
        ...desc
      });
    }

    // 补充 plugins 和 mimeTypes (更复杂的模拟)
    const pluginsData = [
      { name: 'Chrome PDF Plugin', description: 'Portable Document Format', filename: 'internal-pdf-viewer' },
      { name: 'Chrome PDF Viewer', description: '', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai' },
      { name: 'Native Client', description: '', filename: 'internal-nacl-plugin' }
    ];

    const mimeTypesData = [
      { type: 'application/pdf', suffixes: 'pdf', description: 'Portable Document Format' },
      { type: 'application/x-google-chrome-pdf', suffixes: 'pdf', description: 'Portable Document Format' }
    ];

    // 构造 PluginArray 和 Plugin 对象
    function createPluginArray() {
      const plugins = [];
      pluginsData.forEach(p => {
        const plugin = Object.create(Plugin.prototype);
        safeDefineProperty(plugin, 'name', { value: p.name });
        safeDefineProperty(plugin, 'description', { value: p.description });
        safeDefineProperty(plugin, 'filename', { value: p.filename });
        safeDefineProperty(plugin, 'length', { value: 1 });
        plugins.push(plugin);
      });

      const pluginArray = Object.create(PluginArray.prototype);
      safeDefineProperty(pluginArray, 'length', { value: plugins.length, enumerable: false });
      safeDefineProperty(pluginArray, 'item', { value: idx => plugins[idx] });
      safeDefineProperty(pluginArray, 'namedItem', { value: name => plugins.find(p => p.name === name) });
      safeDefineProperty(pluginArray, 'refresh', { value: () => {} });
      
      plugins.forEach((p, i) => {
        safeDefineProperty(pluginArray, i, { value: p, enumerable: true });
        safeDefineProperty(pluginArray, p.name, { value: p, enumerable: false }); // Usually named properties are on the object
      });

      return pluginArray;
    }

    // 构造 MimeTypeArray 和 MimeType 对象
    function createMimeTypeArray(pluginArray) {
      const mimeTypes = [];
      mimeTypesData.forEach(m => {
        const mimeType = Object.create(MimeType.prototype);
        safeDefineProperty(mimeType, 'type', { value: m.type });
        safeDefineProperty(mimeType, 'suffixes', { value: m.suffixes });
        safeDefineProperty(mimeType, 'description', { value: m.description });
        safeDefineProperty(mimeType, 'enabledPlugin', { value: pluginArray[0] }); // 简单关联
        mimeTypes.push(mimeType);
      });

      const mimeTypeArray = Object.create(MimeTypeArray.prototype);
      safeDefineProperty(mimeTypeArray, 'length', { value: mimeTypes.length, enumerable: false });
      safeDefineProperty(mimeTypeArray, 'item', { value: idx => mimeTypes[idx] });
      safeDefineProperty(mimeTypeArray, 'namedItem', { value: name => mimeTypes.find(m => m.type === name) });
      
      mimeTypes.forEach((m, i) => {
        safeDefineProperty(mimeTypeArray, i, { value: m, enumerable: true });
        safeDefineProperty(mimeTypeArray, m.type, { value: m, enumerable: false });
      });

      return mimeTypeArray;
    }

    const pluginArrayInstance = createPluginArray();
    const mimeTypeArrayInstance = createMimeTypeArray(pluginArrayInstance);

    safeDefineProperty(navigator, 'plugins', { get: () => pluginArrayInstance, configurable: true });
    safeDefineProperty(navigator, 'mimeTypes', { get: () => mimeTypeArrayInstance, configurable: true });

    // 补充 connection
    if (!navigator.connection) {
       safeDefineProperty(navigator, 'connection', {
        get: () => ({
          effectiveType: '4g',
          rtt: 50,
          downlink: 10,
          saveData: false,
          addEventListener: function() {},
          removeEventListener: function() {},
          onchange: null
        }),
        configurable: true
      });
    }

    // 补充 permissions
    if (!navigator.permissions) {
      navigator.permissions = {};
    }
    if (!navigator.permissions.query) {
      navigator.permissions.query = function(parameters) {
        return Promise.resolve({ state: 'granted', onchange: null });
      };
      mockNativeToString(navigator.permissions.query, 'query');
    }

    // ========== Window 对象补充 ==========
    
    // Chrome 对象
    if (!window.chrome) {
      window.chrome = {
        runtime: {
          onConnect: { addListener: () => {}, removeListener: () => {}, hasListener: () => false },
          onMessage: { addListener: () => {}, removeListener: () => {}, hasListener: () => false },
          connect: () => {},
          sendMessage: () => {}
        },
        loadTimes: () => ({
           commitLoadTime: Date.now() / 1000,
           connectionInfo: 'http/1.1',
           finishDocumentLoadTime: Date.now() / 1000,
           finishLoadTime: Date.now() / 1000,
           firstPaintAfterLoadTime: 0,
           firstPaintTime: Date.now() / 1000,
           navigationType: 'Other',
           npnNegotiatedProtocol: 'unknown',
           requestTime: Date.now() / 1000,
           startLoadTime: Date.now() / 1000,
           wasAlternateProtocolAvailable: false,
           wasFetchedViaSpdy: false,
           wasNpnNegotiated: false
        }),
        csi: () => ({
           startE: Date.now(),
           onloadT: Date.now(),
           pageT: 0,
           tran: 15
        }),
        app: {
          isInstalled: false,
          InstallState: { DISABLED: 'disabled', INSTALLED: 'installed', NOT_INSTALLED: 'not_installed' },
          RunningState: { CANNOT_RUN: 'cannot_run', READY_TO_RUN: 'ready_to_run', RUNNING: 'running' }
        }
      };
      mockNativeToString(window.chrome.loadTimes, 'loadTimes');
      mockNativeToString(window.chrome.csi, 'csi');
    }

    // 窗口尺寸
    const WindowProps = {
      outerWidth: { get: () => 1920 },
      outerHeight: { get: () => 1080 },
      innerWidth: { get: () => 1920 },
      innerHeight: { get: () => 1040 },
      devicePixelRatio: { get: () => 1 },
      screenLeft: { get: () => 0 },
      screenTop: { get: () => 0 },
      screenX: { get: () => 0 },
      screenY: { get: () => 0 },
      pageXOffset: { get: () => 0 },
      pageYOffset: { get: () => 0 },
      scrollX: { get: () => 0 },
      scrollY: { get: () => 0 }
    };

    for (const [prop, desc] of Object.entries(WindowProps)) {
      safeDefineProperty(window, prop, { configurable: true, ...desc });
    }

    // ========== Screen 对象补充 ==========
    
    if (window.screen) {
      const ScreenProps = {
        width: { get: () => 1920 },
        height: { get: () => 1080 },
        availWidth: { get: () => 1920 },
        availHeight: { get: () => 1040 },
        availLeft: { get: () => 0 },
        availTop: { get: () => 0 },
        colorDepth: { get: () => 24 },
        pixelDepth: { get: () => 24 },
        orientation: { 
          get: () => ({
            angle: 0,
            type: 'landscape-primary',
            lock: () => Promise.resolve(),
            unlock: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            onchange: null
          }) 
        }
      };
      
      for (const [prop, desc] of Object.entries(ScreenProps)) {
         safeDefineProperty(window.screen, prop, { configurable: true, ...desc });
      }
    }

    // ========== Document 对象补充 ==========
    
    // 注意：不要重定义 location，jsdom 已处理
    
    safeDefineProperty(document, 'charset', { get: () => 'UTF-8', configurable: true });
    safeDefineProperty(document, 'characterSet', { get: () => 'UTF-8', configurable: true });
    safeDefineProperty(document, 'compatMode', { get: () => 'CSS1Compat', configurable: true });
    
    // 隐藏属性
    safeDefineProperty(document, 'hidden', { get: () => false, configurable: true });
    safeDefineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });

    // ========== Canvas & WebGL 指纹保护 ==========
    
    try {
      if (typeof HTMLCanvasElement !== 'undefined') {
        // 噪声函数
        const addNoise = (data) => {
           for (let i = 0; i < data.length; i += 4) {
             data[i] = data[i] ^ (Math.floor(Math.random() * 2)); // 极小的位噪声
           }
        };

        // toDataURL
        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        safeDefineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
          value: function() {
            // 只有在检测到指纹探测行为时才加噪
            return originalToDataURL.apply(this, arguments);
          },
          configurable: true,
          writable: true
        });
        mockNativeToString(HTMLCanvasElement.prototype.toDataURL, 'toDataURL');

        // getImageData
        if (typeof CanvasRenderingContext2D !== 'undefined') {
          const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
          safeDefineProperty(CanvasRenderingContext2D.prototype, 'getImageData', {
            value: function() {
              const imageData = originalGetImageData.apply(this, arguments);
              if (imageData && imageData.data) {
                addNoise(imageData.data);
              }
              return imageData;
            },
            configurable: true,
            writable: true
          });
           mockNativeToString(CanvasRenderingContext2D.prototype.getImageData, 'getImageData');
        }
        
        // WebGL - getParameter
        if (typeof WebGLRenderingContext !== 'undefined') {
          const originalGetParameter = WebGLRenderingContext.prototype.getParameter;
          safeDefineProperty(WebGLRenderingContext.prototype, 'getParameter', {
            value: function(parameter) {
              // UNMASKED_VENDOR_WEBGL
              if (parameter === 37445) return 'Intel Inc.';
              // UNMASKED_RENDERER_WEBGL
              if (parameter === 37446) return 'Intel Iris OpenGL Engine';
              return originalGetParameter.apply(this, arguments);
            },
            configurable: true,
            writable: true
          });
          mockNativeToString(WebGLRenderingContext.prototype.getParameter, 'getParameter');
        }
      }
    } catch(e) {}


    
    // ========== 更多多媒体与网络 API 补充 ==========

    // 补充 AudioContext
    if (!window.AudioContext && !window.webkitAudioContext) {
      function MockAudioContext() {
         this.state = 'running';
         this.createAnalyser = () => ({
            connect: () => {},
            disconnect: () => {},
            fftSize: 2048,
            frequencyBinCount: 1024,
            getFloatFrequencyData: (array) => {
               for(let i=0; i<array.length; i++) array[i] = -100 - Math.random() * 50; 
            },
            getByteFrequencyData: (array) => {
               for(let i=0; i<array.length; i++) array[i] = Math.floor(Math.random() * 255);
            }
         });
         this.createOscillator = () => ({
            connect: () => {},
            start: () => {},
            stop: () => {}
         });
         this.close = () => Promise.resolve();
         this.destination = {};
      }
      mockNativeToString(MockAudioContext, 'AudioContext');
      window.AudioContext = MockAudioContext;
      window.webkitAudioContext = MockAudioContext;
    }

    // 补充 RTCPeerConnection (WebRTC)
    if (!window.RTCPeerConnection) {
        function MockRTCPeerConnection(config) {
            this.localDescription = null;
            this.remoteDescription = null;
            this.createDataChannel = () => ({});
            this.createOffer = () => Promise.resolve({ type: 'offer', sdp: 'v=0...' });
            this.createAnswer = () => Promise.resolve({ type: 'answer', sdp: 'v=0...' });
            this.setLocalDescription = () => Promise.resolve();
            this.setRemoteDescription = () => Promise.resolve();
            this.addIceCandidate = () => Promise.resolve();
            this.close = () => {};
            this.addEventListener = () => {};
            this.removeEventListener = () => {};
        }
        mockNativeToString(MockRTCPeerConnection, 'RTCPeerConnection');
        window.RTCPeerConnection = MockRTCPeerConnection;
        // 也可以补一个 window.mozRTCPeerConnection 等
    }





    // 补充 MediaDevices
    const mediaDevicesMock = {
       enumerateDevices: () => Promise.resolve([
         { kind: 'audioinput', label: 'Internal Microphone', deviceId: 'default', groupId: 'group1' },
         { kind: 'videoinput', label: 'FaceTime HD Camera', deviceId: 'video1', groupId: 'group1' }
       ]),
       getUserMedia: () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')),
       addEventListener: () => {},
       removeEventListener: () => {},
       ondevicechange: null
    };

    // Force patch mediaDevices via Proxy if defineProperty fails
    // We wrap the existing navigator in a Proxy to add mediaDevices
    const originalNavigator = window.navigator;
    const navigatorProxy = new Proxy(originalNavigator, {
       get(target, prop) {
          if (prop === 'mediaDevices') {
             return mediaDevicesMock;
          }
          if (prop === 'webdriver') {
             return undefined; // Should be undefined if not present
          }
           // Bind functions to the original target to avoid "Illegal invocation"
          const value = target[prop];
          if (typeof value === 'function') {
            return value.bind(target);
          }
          return value;
       },
       has(target, prop) {
          if (prop === 'mediaDevices') return true;
          if (prop === 'webdriver') return false;
          return prop in target;
       },
       getOwnPropertyDescriptor(target, prop) {
          if (prop === 'webdriver') {
             return undefined;
          }
          if (prop === 'mediaDevices') {
             return { value: mediaDevicesMock, writable: false, enumerable: false, configurable: true };
          }
          return Object.getOwnPropertyDescriptor(target, prop);
       },
       ownKeys(target) {
          const keys = Reflect.ownKeys(target);
          const filtered = keys.filter(k => k !== 'webdriver');
          if (!filtered.includes('mediaDevices')) {
             filtered.push('mediaDevices');
          }
          return filtered;
       }
    });

    try {
       Object.defineProperty(window, 'navigator', {
         get: () => navigatorProxy,
         configurable: true
       });
    } catch (e) {}


    // 补充 Worker
    if (!window.Worker) {
      window.Worker = function(scriptURL) {
        this.onmessage = null;
        this.onerror = null;
        this.postMessage = () => {};
        this.terminate = () => {};
        this.addEventListener = () => {};
        this.removeEventListener = () => {};
      };
      mockNativeToString(window.Worker, 'Worker');
    }

    // 补充 SharedWorker
    if (!window.SharedWorker) {
      window.SharedWorker = function(scriptURL, name) {
        this.port = {
          start: () => {},
          close: () => {},
          postMessage: () => {},
          onmessage: null
        };
        this.onerror = null;
      };
      mockNativeToString(window.SharedWorker, 'SharedWorker');
    }

    // Canvas getContext hook to support WebGL2
    if (typeof HTMLCanvasElement !== 'undefined') {
      const originalGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(contextId, options) {
        if (contextId === 'webgl2') {
           const ctx = originalGetContext.call(this, 'webgl', options) || originalGetContext.call(this, 'experimental-webgl', options);
           if (ctx) return ctx;
           
           // If no webgl context is available (e.g. no canvas package), return a dummy object
           return {
              canvas: this,
              drawingBufferWidth: this.width,
              drawingBufferHeight: this.height,
              getParameter: (id) => {
                  if (id === 37445) return 'Intel Inc.';
                  if (id === 37446) return 'Intel Iris OpenGL Engine';
                  return 0;
              },
              getExtension: () => null,
              createShader: () => {},
              shaderSource: () => {},
              compileShader: () => {},
              createProgram: () => {},
              attachShader: () => {},
              linkProgram: () => {},
              useProgram: () => {},
              getShaderParameter: () => true,
              getProgramParameter: () => true,
              clearColor: () => {},
              clear: () => {},
              enable: () => {},
              disable: () => {},
              viewport: () => {},
              // Add more dummy methods as needed
           };
        }
        return originalGetContext.apply(this, arguments);
      };
      mockNativeToString(HTMLCanvasElement.prototype.getContext, 'getContext');
    }

    // 补充 SpeechSynthesis

    // 补充 SpeechSynthesis
    if (!window.speechSynthesis) {
        window.speechSynthesis = {
            speaking: false,
            pending: false,
            paused: false,
            onvoiceschanged: null,
            getVoices: () => [],
            speak: () => {},
            cancel: () => {},
            pause: () => {},
            resume: () => {},
            addEventListener: () => {},
            removeEventListener: () => {}
        };
    }
    if (!window.SpeechSynthesisUtterance) {
        window.SpeechSynthesisUtterance = function(text) {
            this.text = text;
            this.lang = 'en-US';
            this.pitch = 1;
            this.rate = 1;
            this.volume = 1;
        };
        mockNativeToString(window.SpeechSynthesisUtterance, 'SpeechSynthesisUtterance');
    }

    // 补充 navigator.vibrate

    // 补充 navigator.vibrate
    if (!navigator.vibrate) {
        navigator.vibrate = function() { return true; };
    }

    // 补充 navigator.sendBeacon
    if (!navigator.sendBeacon) {
        navigator.sendBeacon = function() { return true; };
    }

    // ========== DOM 几何模拟 (解决 0 尺寸问题) ==========
    
    // 只有在元素处于 body 内时才给予非零尺寸
    if (window.Element && Element.prototype.getBoundingClientRect) {
      const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
      safeDefineProperty(Element.prototype, 'getBoundingClientRect', {
         value: function() {
            const tag = this.tagName.toLowerCase();
            const createRect = (x, y, w, h) => ({
                x, y, width: w, height: h, top: y, left: x, right: x+w, bottom: y+h,
                toJSON: function() { 
                  return { x: this.x, y: this.y, width: this.width, height: this.height, top: this.top, left: this.left, right: this.right, bottom: this.bottom }; 
                }
            });

            if (this === document.documentElement) {
                return createRect(0, 0, 1920, 1040);
            }
            if (this === document.body) {
                return createRect(0, 0, 1920, 1040);
            }
            if (['div', 'canvas', 'img', 'iframe'].includes(tag)) {
                 return createRect(10, 10, 100 + Math.floor(Math.random()*20), 100 + Math.floor(Math.random()*20));
            }
            
            return originalGetBoundingClientRect.apply(this, arguments);
         },
         configurable: true,
         writable: true
      });
      mockNativeToString(Element.prototype.getBoundingClientRect, 'getBoundingClientRect');
    }

    if (window.Element && Element.prototype.getClientRects) {
        safeDefineProperty(Element.prototype, 'getClientRects', {
            value: function() {
                const rect = this.getBoundingClientRect();
                return {
                    0: rect,
                    length: 1,
                    item: () => rect,
                    [Symbol.iterator]: function* () { yield rect; }
                };
            },
            configurable: true,
            writable: true,
        });
        mockNativeToString(Element.prototype.getClientRects, 'getClientRects');
    }


    // ========== 原型链与检测保护 ==========
    
    // 保护 Function.toString
    const originalFunctionToString = Function.prototype.toString;
    safeDefineProperty(Function.prototype, 'toString', {
      value: function() {
        if (this === Function.prototype.toString) return 'function toString() { [native code] }';
        // 如果我们 hook 了某个函数，并且没有 mock 它的 toString，这里可以尝试处理
        return originalFunctionToString.apply(this, arguments);
      },
      configurable: true,
      writable: true
    });
    
    // 保护 Object.getOwnPropertyNames (隐藏 webdriver)
    const originalGetOwnPropertyNames = Object.getOwnPropertyNames;
    safeDefineProperty(Object, 'getOwnPropertyNames', {
      value: function(obj) {
        let props = originalGetOwnPropertyNames.apply(this, arguments);
        if (obj === navigator) {
          props = props.filter(p => p !== 'webdriver');
        }
        return props;
      },
      configurable: true,
      writable: true
    });
    mockNativeToString(Object.getOwnPropertyNames, 'getOwnPropertyNames');

    // ========== 其他 ==========
    

    // 补充 matchMedia
    if (!window.matchMedia) {
      window.matchMedia = function(query) {
        return {
          matches: false,
          media: query,
          onchange: null,
          addListener: function() {},
          removeListener: function() {},
          addEventListener: function() {},
          removeEventListener: function() {},
          dispatchEvent: function() { return true; }
        };
      };
    }

    // 补充 getBattery
    if (!navigator.getBattery) {
      navigator.getBattery = function() {
        return Promise.resolve({
          charging: true,
          chargingTime: 0,
          dischargingTime: Infinity,
          level: 1.0,
          onchargingchange: null,
          onchargingtimechange: null,
          ondischargingtimechange: null,
          onlevelchange: null,
          addEventListener: function() {},
          removeEventListener: function() {},
          dispatchEvent: function() { return true; }
        });
      };
    }

    // 补充 crypto.subtle
    if (window.crypto && !window.crypto.subtle) {
      // 简单的 mock，不做实际加密
      window.crypto.subtle = {
        encrypt: async () => new ArrayBuffer(0),
        decrypt: async () => new ArrayBuffer(0),
        sign: async () => new ArrayBuffer(0),
        verify: async () => true,
        digest: async () => new ArrayBuffer(0),
        generateKey: async () => ({}),
        deriveKey: async () => ({}),
        deriveBits: async () => new ArrayBuffer(0),
        importKey: async () => ({}),
        exportKey: async () => new ArrayBuffer(0),
        wrapKey: async () => new ArrayBuffer(0),
        unwrapKey: async () => ({})
      };
    }

    // Performance API
    if (typeof performance !== 'undefined') {
      if (!performance.memory) {
         safeDefineProperty(performance, 'memory', {
           get: () => ({ jsHeapSizeLimit: 4294705152, totalJSHeapSize: 10000000, usedJSHeapSize: 8000000 }),
           configurable: true
         });
      }
    }

  })();
`;

/**
 * 创建补环境的浏览器上下文
 */
function createBrowserContext() {
  const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>', {
    url: 'https://example.com',
    referrer: 'https://example.com',
    contentType: 'text/html',
    includeNodeLocations: false,
    storageQuota: 10000000,
    runScripts: 'dangerously',
    resources: 'usable'
  });

  const { window } = dom;
  const { document } = window;

  // 执行补环境脚本
  const script = document.createElement('script');
  script.textContent = envPatchScript;
  document.head.appendChild(script);

  return { window, document, dom };
}

/**
 * 加载并执行浏览器 JS 代码
 * @param {string} filePath - JS 文件路径
 * @param {object} options - 选项
 * @returns {object} - 包含 window 对象的代理，可以访问导入的函数和变量
 */
function loadBrowserJS(filePath, options = {}) {
  const { window, document, dom } = createBrowserContext();

  // 读取文件内容
  const fullPath = path.resolve(filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`文件不存在: ${fullPath}`);
  }

  const code = fs.readFileSync(fullPath, 'utf8');

  // 执行代码
  try {
    // 使用 script 标签执行代码，这样可以保持作用域
    const script = document.createElement('script');
    script.textContent = code;
    document.head.appendChild(script);

    // 创建一个代理对象，方便访问 window 上的函数和变量
    const proxy = new Proxy({}, {
      get(target, prop) {
        if (prop === 'window') {
          return window;
        }
        if (prop === 'document') {
          return document;
        }
        if (prop === 'call') {
          // 提供一个 call 方法，方便调用函数
          return (functionName, ...args) => {
            if (typeof window[functionName] === 'function') {
              return window[functionName](...args);
            }
            throw new Error(`函数 ${functionName} 不存在`);
          };
        }
        if (prop === 'get') {
          // 提供一个 get 方法，获取变量
          return (varName) => {
            return window[varName];
          };
        }
        if (prop === 'eval') {
          // 提供一个 eval 方法，执行代码
          return (code) => {
            const func = new window.Function(code);
            return func();
          };
        }
        // 直接访问 window 上的属性
        return window[prop];
      },
      set(target, prop, value) {
        window[prop] = value;
        return true;
      },
      has(target, prop) {
        return prop in window || prop === 'window' || prop === 'document' || prop === 'call' || prop === 'get' || prop === 'eval';
      }
    });

    return proxy;
  } catch (error) {
    dom.window.close();
    throw error;
  }
}

/**
 * 从代码字符串加载
 */
function loadBrowserJSFromCode(code, options = {}) {
  const { window, document, dom } = createBrowserContext();

  try {
    const script = document.createElement('script');
    script.textContent = code;
    document.head.appendChild(script);

    const proxy = new Proxy({}, {
      get(target, prop) {
        if (prop === 'window') {
          return window;
        }
        if (prop === 'document') {
          return document;
        }
        if (prop === 'call') {
          return (functionName, ...args) => {
            if (typeof window[functionName] === 'function') {
              return window[functionName](...args);
            }
            throw new Error(`函数 ${functionName} 不存在`);
          };
        }
        if (prop === 'get') {
          return (varName) => {
            return window[varName];
          };
        }
        if (prop === 'eval') {
          return (code) => {
            const func = new window.Function(code);
            return func();
          };
        }
        return window[prop];
      },
      set(target, prop, value) {
        window[prop] = value;
        return true;
      },
      has(target, prop) {
        return prop in window || prop === 'window' || prop === 'document' || prop === 'call' || prop === 'get' || prop === 'eval';
      }
    });

    return proxy;
  } catch (error) {
    dom.window.close();
    throw error;
  }
}

/**
 * 自定义 require 函数，用于加载浏览器 JS 文件
 * 使用方式: const env = require('./env-loader').require('./obfuscated.js');
 */
function customRequire(filePath) {
  return loadBrowserJS(filePath);
}

module.exports = {
  loadBrowserJS,
  loadBrowserJSFromCode,
  require: customRequire,
  createBrowserContext
};
