# 补环境检测点清单

本文档列出了 `env-loader.js` 中所有补充的检测点，用于绕过常见的反爬虫检测。

## Navigator 对象检测点 (20个)

### 基础属性
1. ✅ **webdriver** - 隐藏自动化标识，返回 `false`
2. ✅ **userAgent** - 用户代理字符串，返回 `'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'`
3. ✅ **vendor** - 浏览器厂商，返回 `'Google Inc.'`
4. ✅ **appVersion** - 应用版本信息
5. ✅ **appName** - 应用名称，返回 `'Netscape'`
6. ✅ **appCodeName** - 应用代码名，返回 `'Mozilla'`
7. ✅ **platform** - 平台信息，返回 `'MacIntel'`
8. ✅ **languages** - 语言列表，返回 `['zh-CN', 'zh', 'en-US', 'en']`
9. ✅ **language** - 主要语言，返回 `'zh-CN'`

### 硬件信息
10. ✅ **hardwareConcurrency** - CPU 核心数，返回 `8`
11. ✅ **deviceMemory** - 设备内存（GB），返回 `8`
12. ✅ **maxTouchPoints** - 最大触摸点数，返回 `0`

### 功能检测
13. ✅ **cookieEnabled** - Cookie 是否启用，返回 `true`
14. ✅ **doNotTrack** - 不跟踪设置，返回 `null`
15. ✅ **onLine** - 是否在线，返回 `true`
16. ✅ **javaEnabled** - Java 是否启用，返回 `false`

### 插件和 MIME 类型
17. ✅ **plugins** - 插件列表（Chrome PDF Plugin, Chrome PDF Viewer, Native Client）
18. ✅ **mimeTypes** - MIME 类型列表

### API 补充
19. ✅ **getBattery()** - 电池信息 API
20. ✅ **connection** - 网络连接信息（effectiveType, rtt, downlink）
21. ✅ **permissions.query()** - 权限查询 API
22. ✅ **mediaDevices** - 媒体设备 API

## Window 对象检测点 (6个)

23. ✅ **chrome** - Chrome 浏览器对象
   - `chrome.runtime` - 运行时 API
   - `chrome.loadTimes()` - 加载时间
   - `chrome.csi()` - 客户端信息

24. ✅ **outerWidth** - 窗口外部宽度，返回 `1920`
25. ✅ **outerHeight** - 窗口外部高度，返回 `1080`
26. ✅ **innerWidth** - 窗口内部宽度，返回 `1920`
27. ✅ **innerHeight** - 窗口内部高度，返回 `1040`
28. ✅ **devicePixelRatio** - 设备像素比，返回 `1`

## Screen 对象检测点 (6个)

29. ✅ **width** - 屏幕宽度，返回 `1920`
30. ✅ **height** - 屏幕高度，返回 `1080`
31. ✅ **availWidth** - 可用宽度，返回 `1920`
32. ✅ **availHeight** - 可用高度，返回 `1040`
33. ✅ **colorDepth** - 颜色深度，返回 `24`
34. ✅ **pixelDepth** - 像素深度，返回 `24`

## Document 对象检测点 (3个)

35. ✅ **charset** - 字符集，返回 `'UTF-8'`
36. ✅ **characterSet** - 字符集，返回 `'UTF-8'`
37. ✅ **compatMode** - 兼容模式，返回 `'CSS1Compat'`

## Canvas 指纹保护 (3个)

38. ✅ **toDataURL()** - 添加随机噪声保护
39. ✅ **toBlob()** - 添加随机噪声保护
40. ✅ **getImageData()** - 添加微小噪声保护

## WebGL 指纹保护 (3个)

41. ✅ **getParameter(UNMASKED_VENDOR_WEBGL)** - 返回 `'Intel Inc.'`
42. ✅ **getParameter(UNMASKED_RENDERER_WEBGL)** - 返回 `'Intel Iris OpenGL Engine'`
43. ✅ **getExtension()** - 扩展参数保护

## AudioContext 指纹保护 (1个)

44. ✅ **getFloatFrequencyData()** - 添加微小噪声保护

## Function/Object 检测保护 (4个)

45. ✅ **Function.prototype.toString** - 保护原生函数字符串
46. ✅ **eval.toString** - 保护 eval 函数字符串
47. ✅ **Object.getOwnPropertyNames** - 过滤敏感属性（webdriver）
48. ✅ **Object.getOwnPropertyDescriptor** - 隐藏 webdriver 描述符

## Performance API (2个)

49. ✅ **performance.memory** - 内存信息
   - `jsHeapSizeLimit`
   - `totalJSHeapSize`
   - `usedJSHeapSize`

50. ✅ **performance.timing** - 时间信息
   - `navigationStart`

## Storage API (2个)

51. ✅ **localStorage** - 本地存储 API
52. ✅ **sessionStorage** - 会话存储 API

## Date 时间戳保护 (1个)

53. ✅ **Date 构造函数和 Date.now()** - 添加随机偏移保护

## Notification API (1个)

54. ✅ **Notification** - 通知 API
   - `Notification.permission`
   - `Notification.requestPermission()`

## 其他补充 (3个)

55. ✅ **navigator.oscpu** - Firefox 特定属性（返回 undefined）
56. ✅ **navigator.buildID** - Firefox 特定属性（返回 undefined）

## Navigator 对象更多补充 (10个)

43. ✅ **product** - 产品名称，返回 `'Gecko'`
44. ✅ **productSub** - 产品子版本，返回 `'20030107'`
45. ✅ **vendorSub** - 供应商子版本，返回 `''`
46. ✅ **credentials** - Web 认证 API
47. ✅ **serviceWorker** - Service Worker API
48. ✅ **storage** - Storage API（配额管理）
49. ✅ **geolocation** - 地理位置 API
50. ✅ **clipboard** - 剪贴板 API
51. ✅ **bluetooth** - 蓝牙 API（返回 undefined）
52. ✅ **usb** - USB API（返回 undefined）
53. ✅ **serial** - 串口 API（返回 undefined）

## Window 对象更多补充 (15个)

54. ✅ **name** - 窗口名称
55. ✅ **history.length** - 历史记录长度
56. ✅ **history.state** - 历史记录状态
57. ✅ **locationbar** - 地址栏对象
58. ✅ **menubar** - 菜单栏对象
59. ✅ **personalbar** - 个人工具栏对象
60. ✅ **scrollbars** - 滚动条对象
61. ✅ **statusbar** - 状态栏对象
62. ✅ **toolbar** - 工具栏对象
63. ✅ **frameElement** - 框架元素（返回 null）
64. ✅ **frames** - 框架集合
65. ✅ **length** - 框架数量
66. ✅ **opener** - 打开者窗口（返回 null）
67. ✅ **parent** - 父窗口
68. ✅ **top** - 顶层窗口
69. ✅ **self** - 自身窗口引用

## Screen 对象更多补充 (3个)

70. ✅ **orientation** - 屏幕方向
71. ✅ **availLeft** - 可用区域左边距
72. ✅ **availTop** - 可用区域上边距

## Document 对象更多补充 (10个)

73. ✅ **domain** - 域名
74. ✅ **referrer** - 来源页面
75. ✅ **URL** - 文档 URL
76. ✅ **documentURI** - 文档 URI
77. ✅ **readyState** - 文档就绪状态
78. ✅ **lastModified** - 最后修改时间
79. ✅ **location** - 位置对象
80. ✅ **defaultView** - 默认视图（window）
81. ✅ **documentElement.clientWidth** - 文档元素宽度
82. ✅ **documentElement.clientHeight** - 文档元素高度
83. ✅ **body.clientWidth** -  body 宽度
84. ✅ **body.clientHeight** - body 高度

## API 补充 (8个)

85. ✅ **window.matchMedia** - 媒体查询 API
86. ✅ **window.getComputedStyle** - 计算样式 API
87. ✅ **window.crypto** - 加密 API
88. ✅ **window.crypto.getRandomValues** - 随机数生成
89. ✅ **window.crypto.randomUUID** - UUID 生成
90. ✅ **window.crypto.subtle** - Web Crypto API
91. ✅ **document.createElement** - 元素创建增强

## 指纹保护增强 (5个)

92. ✅ **Object.keys** - 过滤 webdriver
93. ✅ **Object.getOwnPropertyNames** - 增强过滤
94. ✅ **Object.getOwnPropertyDescriptors** - 描述符过滤
95. ✅ **Reflect.ownKeys** - 反射键过滤
96. ✅ **Object.prototype.hasOwnProperty** - 属性检查保护

## 环境一致性检查 (3个)

97. ✅ **userAgent 和 appVersion 一致性** - 确保一致
98. ✅ **platform 和 userAgent 一致性** - 从 UA 提取 platform
99. ✅ **window.navigator 一致性** - 确保引用一致
100. ✅ **document.defaultView.navigator 一致性** - 确保引用一致

## 时序检测保护 (4个)

101. ✅ **Performance.now()** - 添加时间偏移保护
102. ✅ **Date.getTime()** - 添加时间偏移保护
103. ✅ **Date.valueOf()** - 添加时间偏移保护
104. ✅ **setTimeout/setInterval** - 添加延迟偏移保护

## 原型链保护 (3个)

105. ✅ **Object.prototype.toString** - 保护对象类型检测
106. ✅ **Function.prototype.toString** - 增强函数字符串保护
107. ✅ **Array.prototype.toString** - 保护数组字符串

## 事件 API 补充 (3个)

108. ✅ **EventTarget 原型方法** - addEventListener, removeEventListener, dispatchEvent
109. ✅ **MouseEvent** - 鼠标事件相关
110. ✅ **KeyboardEvent** - 键盘事件相关

## 网络 API 补充 (3个)

111. ✅ **fetch API** - 网络请求 API
112. ✅ **XMLHttpRequest** - AJAX 请求 API
113. ✅ **WebSocket** - WebSocket 连接 API

## 媒体 API 补充 (3个)

114. ✅ **HTMLMediaElement** - 媒体元素基础方法
115. ✅ **HTMLVideoElement.getVideoPlaybackQuality** - 视频播放质量
116. ✅ **MediaDevices.getUserMedia** - 媒体设备访问

## 存储 API 增强 (2个)

117. ✅ **IndexedDB** - 索引数据库 API
118. ✅ **Cache API** - 缓存 API

## 性能监控 API 保护 (3个)

119. ✅ **PerformanceObserver** - 性能观察者
120. ✅ **PerformanceEntry** - 性能条目
121. ✅ **PerformanceNavigationTiming** - 导航时序保护

## 安全相关检测 (3个)

122. ✅ **Content Security Policy** - CSP 相关
123. ✅ **window.postMessage** - 消息传递保护
124. ✅ **window.atob/btoa** - Base64 编码解码

## DOM API 补充 (3个)

125. ✅ **Element.getBoundingClientRect** - 元素位置信息
126. ✅ **Element.getClientRects** - 元素矩形信息
127. ✅ **Selection API** - 文本选择 API

## 浏览器特性补充 (4个)

128. ✅ **requestAnimationFrame** - 动画帧请求
129. ✅ **cancelAnimationFrame** - 取消动画帧
130. ✅ **requestIdleCallback** - 空闲回调
131. ✅ **cancelIdleCallback** - 取消空闲回调

## 检测保护增强 (4个)

132. ✅ **console 对象保护** - 控制台方法保护
133. ✅ **Error.stack 保护** - 错误堆栈保护
134. ✅ **Proxy 检测** - Proxy 对象检测
135. ✅ **Symbol 检测** - Symbol 对象检测

## Document 更多属性 (10个)

136. ✅ **visibilityState** - 文档可见性状态
137. ✅ **hidden** - 文档是否隐藏
138. ✅ **hasFocus** - 文档是否有焦点
139. ✅ **activeElement** - 活动元素
140. ✅ **fullscreenElement** - 全屏元素
141. ✅ **fullscreenEnabled** - 全屏是否启用
142. ✅ **pointerLockElement** - 指针锁定元素
143. ✅ **mozFullScreenElement** - Firefox 全屏元素
144. ✅ **webkitFullscreenElement** - WebKit 全屏元素
145. ✅ **msFullscreenElement** - IE/Edge 全屏元素

## Window 更多属性 (8个)

146. ✅ **focus/blur** - 窗口焦点方法
147. ✅ **scrollX/scrollY** - 滚动位置
148. ✅ **pageXOffset/pageYOffset** - 页面偏移
149. ✅ **screenX/screenY** - 屏幕位置
150. ✅ **screenLeft/screenTop** - 屏幕左边距/上边距

## 总计

**共 150 个检测点补充**

## 使用建议

1. **测试环境**：运行 `npm run test:env` 测试所有检测点
2. **自定义配置**：可以根据需要修改 `envPatchScript` 中的值
3. **添加新检测点**：在 `envPatchScript` 中添加新的补环境代码

## 常见检测绕过

- ✅ **webdriver 检测** - 已隐藏
- ✅ **Canvas 指纹** - 已添加噪声
- ✅ **WebGL 指纹** - 已修改渲染器信息
- ✅ **AudioContext 指纹** - 已添加噪声
- ✅ **Function.toString 检测** - 已保护
- ✅ **Object.getOwnPropertyNames 检测** - 已过滤
- ✅ **时间戳检测** - 已添加偏移
- ✅ **插件检测** - 已补充常见插件
- ✅ **硬件信息检测** - 已补充合理值
- ✅ **屏幕信息检测** - 已补充标准值

## 注意事项

1. 某些检测点可能需要根据实际目标网站调整
2. Canvas 和 WebGL 的噪声值可以根据需要调整
3. Date 偏移量是随机的，每次创建环境都会不同
4. 某些 API（如 getBattery）返回的是 Promise，需要异步处理

