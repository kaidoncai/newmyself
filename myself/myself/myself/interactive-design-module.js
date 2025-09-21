// 交互设计功能模块

class InteractiveDesignModule {
    constructor() {
        this.interactionModes = {
            navigate: '导航模式',
            select: '选择模式',
            edit: '编辑模式',
            measure: '测量模式',
            annotate: '标注模式'
        };

        this.inputDevices = {
            mouse: { name: '鼠标', enabled: true, sensitivity: 1.0 },
            keyboard: { name: '键盘', enabled: true, shortcuts: true },
            touch: { name: '触控', enabled: false, multitouch: true },
            gamepad: { name: '手柄', enabled: false, connected: false },
            spacemouse: { name: '3D鼠标', enabled: false, connected: false }
        };

        this.gestureControls = {
            orbit: { name: '环绕', mouse: 'left_drag', touch: 'single_drag' },
            pan: { name: '平移', mouse: 'middle_drag', touch: 'two_finger_drag' },
            zoom: { name: '缩放', mouse: 'wheel', touch: 'pinch' },
            select: { name: '选择', mouse: 'left_click', touch: 'tap' },
            context: { name: '右键菜单', mouse: 'right_click', touch: 'long_press' }
        };

        this.keyboardShortcuts = {
            'G': '抓取/移动',
            'R': '旋转',
            'S': '缩放',
            'Tab': '切换编辑模式',
            'A': '全选/取消全选',
            'X': '删除',
            'Z': '撤销',
            'Y': '重做',
            'H': '隐藏选中',
            'Alt+H': '显示隐藏',
            'Ctrl+D': '复制',
            'Ctrl+S': '保存',
            'F': '聚焦到选中对象',
            'Home': '重置视角'
        };

        this.activeMode = 'navigate';
        this.isDragging = false;
        this.selectedObjects = [];
        this.clipboard = [];
        this.undoStack = [];
        this.redoStack = [];

        this.initializeInteractionSystem();
    }

    // 初始化交互系统
    initializeInteractionSystem() {
        this.detectInputDevices();
        this.setupEventListeners();
    }

    // 检测输入设备
    detectInputDevices() {
        // 检测触控支持
        this.inputDevices.touch.enabled = 'ontouchstart' in window;

        // 检测手柄支持
        if (navigator.getGamepads) {
            this.inputDevices.gamepad.enabled = true;
        }

        console.log('检测到的输入设备:', this.inputDevices);
    }

    // 显示交互设计界面
    showInteractiveInterface(containerElement) {
        const interactiveInterface = this.createInteractiveInterface();
        containerElement.appendChild(interactiveInterface);

        // 绑定事件
        this.bindInteractiveEvents();

        return interactiveInterface;
    }

    // 创建交互设计界面
    createInteractiveInterface() {
        const interface = document.createElement('div');
        interface.className = 'interactive-interface';
        interface.innerHTML = `
            <div class="interactive-layout">
                <!-- 交互模式面板 -->
                <div class="interaction-modes">
                    <h4>交互模式</h4>
                    <div class="mode-selector">
                        ${Object.entries(this.interactionModes).map(([key, name]) => `
                            <button class="mode-btn ${key === this.activeMode ? 'active' : ''}"
                                    data-mode="${key}">
                                <span class="mode-icon">${this.getModeIcon(key)}</span>
                                <span class="mode-name">${name}</span>
                            </button>
                        `).join('')}
                    </div>

                    <div class="mode-description">
                        <h5 id="modeTitle">${this.interactionModes[this.activeMode]}</h5>
                        <p id="modeDescription">${this.getModeDescription(this.activeMode)}</p>
                    </div>
                </div>

                <!-- 输入设备设置 -->
                <div class="input-devices">
                    <h4>输入设备</h4>
                    <div class="device-list">
                        ${Object.entries(this.inputDevices).map(([key, device]) => `
                            <div class="device-item ${device.enabled ? 'enabled' : 'disabled'}">
                                <div class="device-header">
                                    <span class="device-name">${device.name}</span>
                                    <div class="device-status">
                                        <span class="status-indicator ${device.enabled ? 'active' : ''}"></span>
                                        <span class="status-text">${device.enabled ? '可用' : '不可用'}</span>
                                    </div>
                                </div>
                                ${device.enabled ? this.createDeviceSettings(key, device) : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 手势控制设置 -->
                <div class="gesture-controls">
                    <h4>手势控制</h4>
                    <div class="gesture-mapping">
                        ${Object.entries(this.gestureControls).map(([key, gesture]) => `
                            <div class="gesture-item">
                                <div class="gesture-name">${gesture.name}</div>
                                <div class="gesture-inputs">
                                    <div class="input-mapping">
                                        <span class="input-label">鼠标:</span>
                                        <span class="input-value">${this.getInputDisplayName(gesture.mouse)}</span>
                                    </div>
                                    <div class="input-mapping">
                                        <span class="input-label">触控:</span>
                                        <span class="input-value">${this.getInputDisplayName(gesture.touch)}</span>
                                    </div>
                                </div>
                                <button class="remap-btn" onclick="remapGesture('${key}')">重新映射</button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 键盘快捷键 -->
                <div class="keyboard-shortcuts">
                    <h4>键盘快捷键</h4>
                    <div class="shortcuts-list">
                        ${Object.entries(this.keyboardShortcuts).map(([key, action]) => `
                            <div class="shortcut-item">
                                <div class="shortcut-key">${key}</div>
                                <div class="shortcut-action">${action}</div>
                                <button class="customize-btn" onclick="customizeShortcut('${key}')">自定义</button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="shortcuts-actions">
                        <button class="reset-shortcuts-btn" onclick="resetShortcuts()">重置默认</button>
                        <button class="export-shortcuts-btn" onclick="exportShortcuts()">导出配置</button>
                    </div>
                </div>

                <!-- 交互示例区域 -->
                <div class="interaction-demo">
                    <h4>交互演示</h4>
                    <div class="demo-viewport">
                        <canvas id="interactionCanvas" width="600" height="400"></canvas>
                        <div class="demo-overlay">
                            <div class="demo-info">
                                <div class="current-action" id="currentAction">等待用户操作...</div>
                                <div class="mouse-position" id="mousePosition">鼠标位置: (0, 0)</div>
                                <div class="selection-info" id="selectionInfo">选中对象: 0</div>
                            </div>
                            <div class="demo-controls">
                                <button class="demo-btn" onclick="resetDemo()">重置演示</button>
                                <button class="demo-btn" onclick="addDemoObject()">添加对象</button>
                                <button class="demo-btn" onclick="clearDemo()">清空场景</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 辅助功能设置 -->
                <div class="accessibility-settings">
                    <h4>辅助功能</h4>
                    <div class="accessibility-options">
                        <label class="accessibility-option">
                            <input type="checkbox" id="highContrast">
                            <span>高对比度模式</span>
                            <small>提高界面可见性</small>
                        </label>
                        <label class="accessibility-option">
                            <input type="checkbox" id="largeText">
                            <span>大字体</span>
                            <small>增大界面文字</small>
                        </label>
                        <label class="accessibility-option">
                            <input type="checkbox" id="reduceMotion">
                            <span>减少动画</span>
                            <small>减少界面动画效果</small>
                        </label>
                        <label class="accessibility-option">
                            <input type="checkbox" id="screenReader">
                            <span>屏幕阅读器支持</span>
                            <small>提供语音描述</small>
                        </label>
                        <label class="accessibility-option">
                            <input type="checkbox" id="colorBlindMode">
                            <span>色盲友好模式</span>
                            <small>调整颜色方案</small>
                        </label>
                    </div>

                    <div class="accessibility-calibration">
                        <h5>输入灵敏度校准</h5>
                        <div class="calibration-control">
                            <label>鼠标灵敏度:</label>
                            <input type="range" id="mouseSensitivity" min="0.1" max="3.0" step="0.1" value="1.0">
                            <span id="mouseSensitivityValue">1.0</span>
                        </div>
                        <div class="calibration-control">
                            <label>滚轮缩放速度:</label>
                            <input type="range" id="zoomSpeed" min="0.5" max="5.0" step="0.1" value="1.0">
                            <span id="zoomSpeedValue">1.0</span>
                        </div>
                        <div class="calibration-control">
                            <label>双击时间间隔:</label>
                            <input type="range" id="doubleClickTime" min="100" max="1000" step="50" value="300">
                            <span id="doubleClickTimeValue">300ms</span>
                        </div>
                    </div>
                </div>

                <!-- 用户行为分析 -->
                <div class="user-analytics">
                    <h4>用户行为分析</h4>
                    <div class="analytics-dashboard">
                        <div class="analytics-stat">
                            <span class="stat-label">操作次数:</span>
                            <span class="stat-value" id="actionCount">0</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="stat-label">选择操作:</span>
                            <span class="stat-value" id="selectCount">0</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="stat-label">移动操作:</span>
                            <span class="stat-value" id="moveCount">0</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="stat-label">使用时长:</span>
                            <span class="stat-value" id="usageTime">0分钟</span>
                        </div>
                    </div>

                    <div class="analytics-chart">
                        <h5>操作热力图</h5>
                        <canvas id="heatmapCanvas" width="300" height="200"></canvas>
                    </div>

                    <div class="analytics-suggestions">
                        <h5>优化建议</h5>
                        <div id="suggestionsList">
                            <p class="no-suggestions">收集更多数据后将提供个性化建议</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        return interface;
    }

    // 获取模式图标
    getModeIcon(mode) {
        const icons = {
            navigate: '🧭',
            select: '👆',
            edit: '✏️',
            measure: '📏',
            annotate: '📝'
        };
        return icons[mode] || '⚙️';
    }

    // 获取模式描述
    getModeDescription(mode) {
        const descriptions = {
            navigate: '自由浏览3D场景，使用鼠标拖拽旋转视角，滚轮缩放',
            select: '点击选择对象，支持多选和框选操作',
            edit: '直接编辑选中对象的属性和位置',
            measure: '测量对象之间的距离和角度',
            annotate: '在场景中添加文字标注和说明'
        };
        return descriptions[mode] || '未知模式';
    }

    // 创建设备设置
    createDeviceSettings(deviceKey, device) {
        if (deviceKey === 'mouse') {
            return `
                <div class="device-settings">
                    <div class="setting-item">
                        <label>灵敏度:</label>
                        <input type="range" min="0.1" max="3.0" step="0.1" value="${device.sensitivity}">
                        <span>${device.sensitivity}</span>
                    </div>
                    <div class="setting-item">
                        <label>反向Y轴:</label>
                        <input type="checkbox">
                    </div>
                </div>
            `;
        } else if (deviceKey === 'touch') {
            return `
                <div class="device-settings">
                    <div class="setting-item">
                        <label>多点触控:</label>
                        <input type="checkbox" ${device.multitouch ? 'checked' : ''}>
                    </div>
                    <div class="setting-item">
                        <label>手势识别:</label>
                        <input type="checkbox" checked>
                    </div>
                </div>
            `;
        }
        return '';
    }

    // 获取输入显示名称
    getInputDisplayName(input) {
        const names = {
            'left_drag': '左键拖拽',
            'middle_drag': '中键拖拽',
            'right_drag': '右键拖拽',
            'left_click': '左键点击',
            'right_click': '右键点击',
            'wheel': '滚轮',
            'single_drag': '单指拖拽',
            'two_finger_drag': '双指拖拽',
            'pinch': '双指捏合',
            'tap': '点击',
            'long_press': '长按'
        };
        return names[input] || input;
    }

    // 设置事件监听器
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }

    // 绑定交互事件
    bindInteractiveEvents() {
        // 模式切换
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.switchMode(mode);
            });
        });

        // 辅助功能设置
        document.querySelectorAll('.accessibility-option input').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleAccessibilityFeature(e.target.id, e.target.checked);
            });
        });

        // 灵敏度滑块
        ['mouseSensitivity', 'zoomSpeed', 'doubleClickTime'].forEach(id => {
            const slider = document.getElementById(id);
            const valueSpan = document.getElementById(`${id}Value`);

            if (slider && valueSpan) {
                slider.addEventListener('input', (e) => {
                    const value = e.target.value;
                    valueSpan.textContent = id === 'doubleClickTime' ? `${value}ms` : value;
                    this.updateSetting(id, parseFloat(value));
                });
            }
        });

        // 初始化交互演示
        this.initializeDemo();

        // 开始用户行为追踪
        this.startUserAnalytics();
    }

    // 切换交互模式
    switchMode(mode) {
        if (this.interactionModes[mode]) {
            this.activeMode = mode;

            // 更新按钮状态
            document.querySelectorAll('.mode-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelector(`[data-mode="${mode}"]`).classList.add('active');

            // 更新描述
            document.getElementById('modeTitle').textContent = this.interactionModes[mode];
            document.getElementById('modeDescription').textContent = this.getModeDescription(mode);

            // 更新光标样式
            this.updateCursor(mode);

            this.trackUserAction('mode_switch', { mode });
            console.log(`切换到交互模式: ${this.interactionModes[mode]}`);
        }
    }

    // 更新光标样式
    updateCursor(mode) {
        const canvas = document.getElementById('interactionCanvas');
        if (!canvas) return;

        const cursors = {
            navigate: 'grab',
            select: 'default',
            edit: 'move',
            measure: 'crosshair',
            annotate: 'text'
        };

        canvas.style.cursor = cursors[mode] || 'default';
    }

    // 切换辅助功能
    toggleAccessibilityFeature(feature, enabled) {
        console.log(`${feature}: ${enabled ? '启用' : '禁用'}`);

        switch (feature) {
            case 'highContrast':
                this.toggleHighContrast(enabled);
                break;
            case 'largeText':
                this.toggleLargeText(enabled);
                break;
            case 'reduceMotion':
                this.toggleReduceMotion(enabled);
                break;
            case 'screenReader':
                this.toggleScreenReader(enabled);
                break;
            case 'colorBlindMode':
                this.toggleColorBlindMode(enabled);
                break;
        }

        this.trackUserAction('accessibility_toggle', { feature, enabled });
    }

    // 高对比度模式
    toggleHighContrast(enabled) {
        document.body.classList.toggle('high-contrast', enabled);
    }

    // 大字体模式
    toggleLargeText(enabled) {
        document.body.classList.toggle('large-text', enabled);
    }

    // 减少动画
    toggleReduceMotion(enabled) {
        document.body.classList.toggle('reduce-motion', enabled);
    }

    // 屏幕阅读器支持
    toggleScreenReader(enabled) {
        // 实现屏幕阅读器支持逻辑
        console.log('屏幕阅读器支持:', enabled);
    }

    // 色盲友好模式
    toggleColorBlindMode(enabled) {
        document.body.classList.toggle('color-blind-mode', enabled);
    }

    // 更新设置
    updateSetting(setting, value) {
        switch (setting) {
            case 'mouseSensitivity':
                this.inputDevices.mouse.sensitivity = value;
                break;
            case 'zoomSpeed':
                this.zoomSpeed = value;
                break;
            case 'doubleClickTime':
                this.doubleClickTime = value;
                break;
        }

        console.log(`更新设置 ${setting}: ${value}`);
    }

    // 处理键盘按下
    handleKeyDown(e) {
        const key = this.getKeyString(e);
        const action = this.keyboardShortcuts[key];

        if (action) {
            e.preventDefault();
            this.executeShortcut(action, e);
            this.trackUserAction('keyboard_shortcut', { key, action });
        }
    }

    // 处理键盘释放
    handleKeyUp(e) {
        // 处理键盘释放事件
    }

    // 获取按键字符串
    getKeyString(e) {
        let key = e.key.toUpperCase();

        if (e.ctrlKey && key !== 'CONTROL') key = 'Ctrl+' + key;
        if (e.altKey && key !== 'ALT') key = 'Alt+' + key;
        if (e.shiftKey && key !== 'SHIFT') key = 'Shift+' + key;

        return key;
    }

    // 执行快捷键
    executeShortcut(action, e) {
        console.log(`执行快捷键操作: ${action}`);

        switch (action) {
            case '抓取/移动':
                this.switchMode('edit');
                break;
            case '旋转':
                // 实现旋转逻辑
                break;
            case '缩放':
                // 实现缩放逻辑
                break;
            case '切换编辑模式':
                this.toggleEditMode();
                break;
            case '全选/取消全选':
                this.toggleSelectAll();
                break;
            case '删除':
                this.deleteSelected();
                break;
            case '撤销':
                this.undo();
                break;
            case '重做':
                this.redo();
                break;
            // ... 其他快捷键操作
        }
    }

    // 初始化交互演示
    initializeDemo() {
        const canvas = document.getElementById('interactionCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.demoObjects = [];

        // 添加几个示例对象
        this.addDemoObject(canvas.width / 2 - 50, canvas.height / 2 - 25, '#3498DB');
        this.addDemoObject(canvas.width / 2 + 50, canvas.height / 2 + 25, '#E74C3C');

        // 绑定鼠标事件
        canvas.addEventListener('mousedown', (e) => this.handleDemoMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.handleDemoMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.handleDemoMouseUp(e));
        canvas.addEventListener('click', (e) => this.handleDemoClick(e));

        // 绘制初始场景
        this.renderDemo();
    }

    // 处理演示鼠标按下
    handleDemoMouseDown(e) {
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.isDragging = true;
        this.dragStart = { x, y };

        // 检查是否点击了对象
        const clickedObject = this.getObjectAt(x, y);
        if (clickedObject) {
            this.selectObject(clickedObject);
            document.getElementById('currentAction').textContent = '拖拽对象';
        } else {
            this.clearSelection();
            document.getElementById('currentAction').textContent = '拖拽视角';
        }

        this.trackUserAction('mouse_down', { x, y, mode: this.activeMode });
    }

    // 处理演示鼠标移动
    handleDemoMouseMove(e) {
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // 更新鼠标位置显示
        document.getElementById('mousePosition').textContent = `鼠标位置: (${Math.round(x)}, ${Math.round(y)})`;

        if (this.isDragging) {
            const deltaX = x - this.dragStart.x;
            const deltaY = y - this.dragStart.y;

            if (this.selectedObjects.length > 0) {
                // 移动选中对象
                this.selectedObjects.forEach(obj => {
                    obj.x += deltaX;
                    obj.y += deltaY;
                });
                document.getElementById('currentAction').textContent = `移动对象 (${Math.round(deltaX)}, ${Math.round(deltaY)})`;
            }

            this.dragStart = { x, y };
            this.renderDemo();
        }
    }

    // 处理演示鼠标释放
    handleDemoMouseUp(e) {
        this.isDragging = false;
        document.getElementById('currentAction').textContent = '等待用户操作...';

        this.trackUserAction('mouse_up', { mode: this.activeMode });
    }

    // 处理演示点击
    handleDemoClick(e) {
        if (this.activeMode === 'select') {
            const rect = e.target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const clickedObject = this.getObjectAt(x, y);
            if (clickedObject) {
                this.selectObject(clickedObject);
            } else {
                this.clearSelection();
            }

            this.renderDemo();
            this.trackUserAction('select', { hasSelection: this.selectedObjects.length > 0 });
        }
    }

    // 获取指定位置的对象
    getObjectAt(x, y) {
        return this.demoObjects.find(obj => {
            return x >= obj.x && x <= obj.x + obj.width &&
                   y >= obj.y && y <= obj.y + obj.height;
        });
    }

    // 选择对象
    selectObject(obj) {
        if (!this.selectedObjects.includes(obj)) {
            this.selectedObjects.push(obj);
        }
        this.updateSelectionInfo();
    }

    // 清除选择
    clearSelection() {
        this.selectedObjects = [];
        this.updateSelectionInfo();
    }

    // 更新选择信息
    updateSelectionInfo() {
        document.getElementById('selectionInfo').textContent = `选中对象: ${this.selectedObjects.length}`;
    }

    // 渲染演示场景
    renderDemo() {
        const canvas = document.getElementById('interactionCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // 清空画布
        ctx.fillStyle = '#F8F9FA';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制网格
        ctx.strokeStyle = '#E9ECEF';
        ctx.lineWidth = 1;
        for (let x = 0; x <= canvas.width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= canvas.height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // 绘制对象
        this.demoObjects.forEach(obj => {
            ctx.fillStyle = obj.color;
            ctx.fillRect(obj.x, obj.y, obj.width, obj.height);

            // 如果对象被选中，绘制选择框
            if (this.selectedObjects.includes(obj)) {
                ctx.strokeStyle = '#007BFF';
                ctx.lineWidth = 2;
                ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
            }
        });
    }

    // 开始用户行为分析
    startUserAnalytics() {
        this.analytics = {
            actionCount: 0,
            selectCount: 0,
            moveCount: 0,
            startTime: Date.now(),
            heatmap: new Array(30).fill(0).map(() => new Array(20).fill(0))
        };

        // 定期更新使用时长
        setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.analytics.startTime) / 60000);
            document.getElementById('usageTime').textContent = `${elapsed}分钟`;
        }, 60000);

        // 绘制初始热力图
        this.updateHeatmap();
    }

    // 追踪用户操作
    trackUserAction(action, data = {}) {
        this.analytics.actionCount++;
        document.getElementById('actionCount').textContent = this.analytics.actionCount;

        switch (action) {
            case 'select':
            case 'mouse_down':
                this.analytics.selectCount++;
                document.getElementById('selectCount').textContent = this.analytics.selectCount;
                break;
            case 'mouse_move':
                this.analytics.moveCount++;
                document.getElementById('moveCount').textContent = this.analytics.moveCount;
                break;
        }

        // 更新热力图数据
        if (data.x !== undefined && data.y !== undefined) {
            const canvas = document.getElementById('interactionCanvas');
            if (canvas) {
                const heatX = Math.floor((data.x / canvas.width) * 30);
                const heatY = Math.floor((data.y / canvas.height) * 20);
                if (heatX >= 0 && heatX < 30 && heatY >= 0 && heatY < 20) {
                    this.analytics.heatmap[heatX][heatY]++;
                    this.updateHeatmap();
                }
            }
        }

        // 生成个性化建议
        this.generateSuggestions();

        console.log(`用户操作: ${action}`, data);
    }

    // 更新热力图
    updateHeatmap() {
        const canvas = document.getElementById('heatmapCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const cellWidth = canvas.width / 30;
        const cellHeight = canvas.height / 20;

        // 找到最大值用于归一化
        const maxValue = Math.max(...this.analytics.heatmap.flat()) || 1;

        for (let x = 0; x < 30; x++) {
            for (let y = 0; y < 20; y++) {
                const intensity = this.analytics.heatmap[x][y] / maxValue;
                const alpha = Math.min(intensity, 1);

                ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
                ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth, cellHeight);
            }
        }
    }

    // 生成个性化建议
    generateSuggestions() {
        const suggestions = [];

        if (this.analytics.actionCount > 50) {
            if (this.analytics.selectCount / this.analytics.actionCount > 0.7) {
                suggestions.push('您经常使用选择操作，建议学习框选快捷键提高效率');
            }

            if (this.analytics.moveCount / this.analytics.actionCount > 0.5) {
                suggestions.push('您经常移动视角，建议调整鼠标灵敏度以获得更好体验');
            }
        }

        const suggestionsList = document.getElementById('suggestionsList');
        if (suggestions.length > 0) {
            suggestionsList.innerHTML = suggestions.map(s => `<p class="suggestion">${s}</p>`).join('');
        }
    }

    // 一些实用方法
    toggleEditMode() {
        // 切换编辑模式逻辑
    }

    toggleSelectAll() {
        if (this.selectedObjects.length === this.demoObjects.length) {
            this.clearSelection();
        } else {
            this.selectedObjects = [...this.demoObjects];
            this.updateSelectionInfo();
        }
        this.renderDemo();
    }

    deleteSelected() {
        this.selectedObjects.forEach(obj => {
            const index = this.demoObjects.indexOf(obj);
            if (index > -1) {
                this.demoObjects.splice(index, 1);
            }
        });
        this.selectedObjects = [];
        this.updateSelectionInfo();
        this.renderDemo();
    }

    undo() {
        // 撤销操作逻辑
        console.log('撤销操作');
    }

    redo() {
        // 重做操作逻辑
        console.log('重做操作');
    }
}

// 全局函数
window.remapGesture = function(gestureKey) {
    console.log(`重新映射手势: ${gestureKey}`);
    alert('手势重映射功能开发中...');
};

window.customizeShortcut = function(shortcutKey) {
    const newKey = prompt(`请输入 "${interactiveDesignModule.keyboardShortcuts[shortcutKey]}" 的新快捷键:`);
    if (newKey && newKey !== shortcutKey) {
        const action = interactiveDesignModule.keyboardShortcuts[shortcutKey];
        delete interactiveDesignModule.keyboardShortcuts[shortcutKey];
        interactiveDesignModule.keyboardShortcuts[newKey] = action;
        console.log(`快捷键已更新: ${newKey} -> ${action}`);
    }
};

window.resetShortcuts = function() {
    if (confirm('确定要重置所有快捷键到默认设置吗？')) {
        interactiveDesignModule.keyboardShortcuts = {
            'G': '抓取/移动',
            'R': '旋转',
            'S': '缩放',
            'Tab': '切换编辑模式',
            'A': '全选/取消全选',
            'X': '删除',
            'Z': '撤销',
            'Y': '重做',
            'H': '隐藏选中',
            'Alt+H': '显示隐藏',
            'Ctrl+D': '复制',
            'Ctrl+S': '保存',
            'F': '聚焦到选中对象',
            'Home': '重置视角'
        };
        console.log('快捷键已重置');
    }
};

window.exportShortcuts = function() {
    const config = JSON.stringify(interactiveDesignModule.keyboardShortcuts, null, 2);
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'keyboard_shortcuts.json';
    link.click();

    URL.revokeObjectURL(url);
    console.log('快捷键配置已导出');
};

window.resetDemo = function() {
    interactiveDesignModule.demoObjects = [];
    interactiveDesignModule.selectedObjects = [];

    // 重新添加默认对象
    const canvas = document.getElementById('interactionCanvas');
    if (canvas) {
        interactiveDesignModule.addDemoObject(canvas.width / 2 - 50, canvas.height / 2 - 25, '#3498DB');
        interactiveDesignModule.addDemoObject(canvas.width / 2 + 50, canvas.height / 2 + 25, '#E74C3C');
    }

    interactiveDesignModule.updateSelectionInfo();
    interactiveDesignModule.renderDemo();
};

window.addDemoObject = function() {
    const canvas = document.getElementById('interactionCanvas');
    if (canvas) {
        const x = Math.random() * (canvas.width - 50);
        const y = Math.random() * (canvas.height - 50);
        const colors = ['#3498DB', '#E74C3C', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        interactiveDesignModule.addDemoObject(x, y, color);
        interactiveDesignModule.renderDemo();
    }
};

window.clearDemo = function() {
    interactiveDesignModule.demoObjects = [];
    interactiveDesignModule.selectedObjects = [];
    interactiveDesignModule.updateSelectionInfo();
    interactiveDesignModule.renderDemo();
};

// 在InteractiveDesignModule类中添加addDemoObject方法
InteractiveDesignModule.prototype.addDemoObject = function(x, y, color) {
    this.demoObjects.push({
        x: x || Math.random() * 500,
        y: y || Math.random() * 300,
        width: 50,
        height: 50,
        color: color || '#3498DB'
    });
};

// 全局交互设计模块实例
window.interactiveDesignModule = new InteractiveDesignModule();