// VR预览功能模块

class VRPreviewModule {
    constructor() {
        this.vrSession = null;
        this.vrSupported = false;
        this.vrMode = 'none'; // 'none', 'desktop', 'vr', 'ar'
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;

        // VR设备兼容性
        this.vrDevices = {
            oculus: { name: 'Oculus Quest/Rift', supported: true },
            vive: { name: 'HTC Vive', supported: true },
            pico: { name: 'Pico VR', supported: true },
            cardboard: { name: 'Google Cardboard', supported: true },
            webxr: { name: 'WebXR兼容设备', supported: true }
        };

        this.checkVRSupport();
    }

    // 检查VR支持
    async checkVRSupport() {
        if ('xr' in navigator) {
            try {
                this.vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
            } catch (error) {
                console.log('VR不支持:', error);
                this.vrSupported = false;
            }
        }
    }

    // 显示VR预览对话框
    showVRDialog(model) {
        const dialog = this.createVRDialog();
        document.body.appendChild(dialog);

        // 绑定事件
        this.bindVREvents(dialog, model);

        // 显示对话框
        setTimeout(() => dialog.classList.add('show'), 10);

        // 初始化VR环境信息
        this.updateVRInfo(dialog);
    }

    // 创建VR对话框
    createVRDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'vr-dialog-overlay';
        dialog.innerHTML = `
            <div class="vr-dialog">
                <div class="dialog-header">
                    <h3>VR虚拟现实预览</h3>
                    <button class="close-btn" onclick="this.closest('.vr-dialog-overlay').remove()">&times;</button>
                </div>

                <div class="dialog-content">
                    <div class="vr-interface">
                        <!-- VR模式选择 -->
                        <div class="vr-modes">
                            <h4>预览模式</h4>
                            <div class="mode-grid">
                                <div class="mode-card" data-mode="desktop">
                                    <div class="mode-icon">🖥️</div>
                                    <h5>桌面预览</h5>
                                    <p>在浏览器中进行3D漫游</p>
                                    <button class="mode-btn" id="desktopMode">开始预览</button>
                                </div>
                                <div class="mode-card" data-mode="vr">
                                    <div class="mode-icon">🥽</div>
                                    <h5>VR沉浸体验</h5>
                                    <p>使用VR头显进行真实体验</p>
                                    <button class="mode-btn" id="vrMode" ${!this.vrSupported ? 'disabled' : ''}>
                                        ${this.vrSupported ? '进入VR' : 'VR不支持'}
                                    </button>
                                </div>
                                <div class="mode-card" data-mode="ar">
                                    <div class="mode-icon">📱</div>
                                    <h5>AR增强现实</h5>
                                    <p>在现实环境中预览模型</p>
                                    <button class="mode-btn" id="arMode">开始AR</button>
                                </div>
                                <div class="mode-card" data-mode="360">
                                    <div class="mode-icon">🌐</div>
                                    <h5>全景预览</h5>
                                    <p>360度全景漫游体验</p>
                                    <button class="mode-btn" id="panoramaMode">生成全景</button>
                                </div>
                            </div>
                        </div>

                        <!-- VR设置 -->
                        <div class="vr-settings">
                            <h4>VR设置</h4>
                            <div class="settings-grid">
                                <div class="setting-group">
                                    <h5>移动方式</h5>
                                    <select id="locomotionType">
                                        <option value="teleport">瞬移移动</option>
                                        <option value="smooth">平滑移动</option>
                                        <option value="room">房间尺度</option>
                                    </select>
                                </div>
                                <div class="setting-group">
                                    <h5>舒适度设置</h5>
                                    <label class="setting-item">
                                        <input type="checkbox" id="comfortVignette" checked>
                                        <span>舒适度渐晕</span>
                                    </label>
                                    <label class="setting-item">
                                        <input type="checkbox" id="snapTurning" checked>
                                        <span>快速转向</span>
                                    </label>
                                </div>
                                <div class="setting-group">
                                    <h5>渲染质量</h5>
                                    <select id="vrQuality">
                                        <option value="low">低质量 (高帧率)</option>
                                        <option value="medium" selected>中等质量</option>
                                        <option value="high">高质量 (低帧率)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- VR环境信息 -->
                        <div class="vr-info">
                            <h4>设备信息</h4>
                            <div id="vrDeviceInfo" class="device-info">
                                <div class="info-loading">检测VR设备中...</div>
                            </div>

                            <h4>兼容性检查</h4>
                            <div class="compatibility-list">
                                <div class="compat-item">
                                    <span class="compat-feature">WebXR支持</span>
                                    <span class="compat-status" id="webxrStatus">检测中</span>
                                </div>
                                <div class="compat-item">
                                    <span class="compat-feature">VR控制器</span>
                                    <span class="compat-status" id="controllerStatus">检测中</span>
                                </div>
                                <div class="compat-item">
                                    <span class="compat-feature">手势追踪</span>
                                    <span class="compat-status" id="handTrackingStatus">检测中</span>
                                </div>
                                <div class="compat-item">
                                    <span class="compat-feature">空间追踪</span>
                                    <span class="compat-status" id="spatialTrackingStatus">检测中</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- VR预览窗口 -->
                    <div class="vr-preview" id="vrPreviewContainer" style="display: none;">
                        <div class="preview-header">
                            <h4>VR预览窗口</h4>
                            <div class="preview-controls">
                                <button id="fullscreenBtn">全屏</button>
                                <button id="exitVRBtn">退出VR</button>
                            </div>
                        </div>
                        <div class="preview-viewport">
                            <canvas id="vrCanvas" width="800" height="600"></canvas>
                        </div>
                        <div class="vr-controls">
                            <div class="control-section">
                                <h5>移动控制</h5>
                                <div class="movement-controls">
                                    <button class="control-btn" id="moveForward">↑</button>
                                    <div class="horizontal-controls">
                                        <button class="control-btn" id="moveLeft">←</button>
                                        <button class="control-btn" id="moveRight">→</button>
                                    </div>
                                    <button class="control-btn" id="moveBackward">↓</button>
                                </div>
                            </div>
                            <div class="control-section">
                                <h5>视角控制</h5>
                                <div class="view-controls">
                                    <button class="control-btn" id="lookUp">抬头</button>
                                    <button class="control-btn" id="lookDown">低头</button>
                                    <button class="control-btn" id="turnLeft">左转</button>
                                    <button class="control-btn" id="turnRight">右转</button>
                                </div>
                            </div>
                            <div class="control-section">
                                <h5>快速定位</h5>
                                <div class="position-controls">
                                    <button class="control-btn" id="centerView">居中视角</button>
                                    <button class="control-btn" id="topView">俯视图</button>
                                    <button class="control-btn" id="walkHeight">行走高度</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dialog-footer">
                    <button class="btn-secondary" onclick="this.closest('.vr-dialog-overlay').remove()">关闭</button>
                    <button class="btn-primary" id="shareVR">分享VR体验</button>
                </div>
            </div>
        `;

        return dialog;
    }

    // 绑定VR事件
    bindVREvents(dialog, model) {
        const desktopBtn = dialog.querySelector('#desktopMode');
        const vrBtn = dialog.querySelector('#vrMode');
        const arBtn = dialog.querySelector('#arMode');
        const panoramaBtn = dialog.querySelector('#panoramaMode');
        const shareBtn = dialog.querySelector('#shareVR');

        desktopBtn.addEventListener('click', () => {
            this.startDesktopPreview(dialog, model);
        });

        if (this.vrSupported) {
            vrBtn.addEventListener('click', () => {
                this.startVRPreview(dialog, model);
            });
        }

        arBtn.addEventListener('click', () => {
            this.startARPreview(dialog, model);
        });

        panoramaBtn.addEventListener('click', () => {
            this.generatePanorama(dialog, model);
        });

        shareBtn.addEventListener('click', () => {
            this.shareVRExperience();
        });
    }

    // 更新VR信息
    async updateVRInfo(dialog) {
        const deviceInfo = dialog.querySelector('#vrDeviceInfo');
        const webxrStatus = dialog.querySelector('#webxrStatus');
        const controllerStatus = dialog.querySelector('#controllerStatus');
        const handTrackingStatus = dialog.querySelector('#handTrackingStatus');
        const spatialTrackingStatus = dialog.querySelector('#spatialTrackingStatus');

        // 检测WebXR支持
        webxrStatus.textContent = this.vrSupported ? '✅ 支持' : '❌ 不支持';
        webxrStatus.className = `compat-status ${this.vrSupported ? 'supported' : 'unsupported'}`;

        // 模拟设备检测
        setTimeout(() => {
            deviceInfo.innerHTML = `
                <div class="device-detected">
                    <div class="device-item">
                        <span class="device-name">浏览器VR</span>
                        <span class="device-status ${this.vrSupported ? 'connected' : 'disconnected'}">
                            ${this.vrSupported ? '可用' : '不可用'}
                        </span>
                    </div>
                    ${this.vrSupported ? `
                        <div class="device-specs">
                            <p>分辨率: 2160×1200 (单眼1080×1200)</p>
                            <p>刷新率: 72-90Hz</p>
                            <p>视场角: 110°</p>
                        </div>
                    ` : '<p class="no-device">未检测到VR设备</p>'}
                </div>
            `;

            controllerStatus.textContent = this.vrSupported ? '✅ 支持' : '❌ 不支持';
            controllerStatus.className = `compat-status ${this.vrSupported ? 'supported' : 'unsupported'}`;

            handTrackingStatus.textContent = '🔍 实验性支持';
            handTrackingStatus.className = 'compat-status experimental';

            spatialTrackingStatus.textContent = this.vrSupported ? '✅ 支持' : '❌ 不支持';
            spatialTrackingStatus.className = `compat-status ${this.vrSupported ? 'supported' : 'unsupported'}`;
        }, 1500);
    }

    // 开始桌面预览
    startDesktopPreview(dialog, model) {
        const previewContainer = dialog.querySelector('#vrPreviewContainer');
        previewContainer.style.display = 'block';

        this.vrMode = 'desktop';
        this.initializeThreeJS(dialog, model);

        // 绑定控制事件
        this.bindDesktopControls(dialog);
    }

    // 初始化Three.js场景
    initializeThreeJS(dialog, model) {
        const canvas = dialog.querySelector('#vrCanvas');

        // 创建渲染器
        this.renderer = new MockWebGLRenderer({ canvas: canvas });
        this.renderer.setSize(800, 600);

        // 创建场景
        this.scene = new MockScene();

        // 创建相机
        this.camera = new MockPerspectiveCamera(75, 800/600, 0.1, 1000);
        this.camera.position.set(0, 1.6, 5); // 人眼高度

        // 创建控制器
        this.controls = new MockOrbitControls(this.camera, canvas);

        // 添加3D模型到场景
        this.addModelToScene(model);

        // 开始渲染循环
        this.startRenderLoop();

        // 模拟在canvas上绘制
        this.drawMockScene(canvas);
    }

    // 绘制模拟场景
    drawMockScene(canvas) {
        const ctx = canvas.getContext('2d');

        // 绘制天空渐变
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制地面
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);

        // 绘制房间轮廓
        ctx.strokeStyle = '#2C3E50';
        ctx.lineWidth = 3;
        ctx.strokeRect(canvas.width * 0.2, canvas.height * 0.3,
                      canvas.width * 0.6, canvas.height * 0.4);

        // 绘制门
        ctx.fillStyle = '#E74C3C';
        ctx.fillRect(canvas.width * 0.45, canvas.height * 0.7,
                    canvas.width * 0.1, canvas.height * 0.1);

        // 添加文字提示
        ctx.fillStyle = '#2C3E50';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('VR预览 - 使用控制器进行漫游', canvas.width / 2, 30);
        ctx.font = '12px Arial';
        ctx.fillText('拖拽鼠标旋转视角，滚轮缩放', canvas.width / 2, 50);
    }

    // 绑定桌面控制
    bindDesktopControls(dialog) {
        const canvas = dialog.querySelector('#vrCanvas');

        // 鼠标控制
        let isMouseDown = false;
        let lastMouseX = 0;
        let lastMouseY = 0;

        canvas.addEventListener('mousedown', (e) => {
            isMouseDown = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
            canvas.style.cursor = 'grabbing';
        });

        canvas.addEventListener('mousemove', (e) => {
            if (isMouseDown) {
                const deltaX = e.clientX - lastMouseX;
                const deltaY = e.clientY - lastMouseY;

                // 模拟相机旋转
                this.rotateCamera(deltaX * 0.01, deltaY * 0.01);

                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
            }
        });

        canvas.addEventListener('mouseup', () => {
            isMouseDown = false;
            canvas.style.cursor = 'grab';
        });

        // 滚轮缩放
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.zoomCamera(e.deltaY * 0.001);
        });

        // 按键控制
        const controlButtons = {
            moveForward: () => this.moveCamera(0, 0, -0.5),
            moveBackward: () => this.moveCamera(0, 0, 0.5),
            moveLeft: () => this.moveCamera(-0.5, 0, 0),
            moveRight: () => this.moveCamera(0.5, 0, 0),
            lookUp: () => this.rotateCamera(0, -0.1),
            lookDown: () => this.rotateCamera(0, 0.1),
            turnLeft: () => this.rotateCamera(-0.2, 0),
            turnRight: () => this.rotateCamera(0.2, 0),
            centerView: () => this.resetCamera(),
            topView: () => this.setTopView(),
            walkHeight: () => this.setWalkHeight()
        };

        Object.entries(controlButtons).forEach(([id, action]) => {
            const btn = dialog.querySelector(`#${id}`);
            if (btn) {
                btn.addEventListener('click', action);
            }
        });
    }

    // 相机控制方法
    moveCamera(x, y, z) {
        if (this.camera) {
            this.camera.position.x += x;
            this.camera.position.y += y;
            this.camera.position.z += z;
        }
    }

    rotateCamera(deltaX, deltaY) {
        // 模拟相机旋转逻辑
        console.log(`旋转相机: ${deltaX}, ${deltaY}`);
    }

    zoomCamera(delta) {
        if (this.camera) {
            this.camera.position.z += delta * 5;
            this.camera.position.z = Math.max(0.5, Math.min(20, this.camera.position.z));
        }
    }

    resetCamera() {
        if (this.camera) {
            this.camera.position.set(0, 1.6, 5);
        }
    }

    setTopView() {
        if (this.camera) {
            this.camera.position.set(0, 10, 0);
        }
    }

    setWalkHeight() {
        if (this.camera) {
            this.camera.position.y = 1.6; // 标准人眼高度
        }
    }

    // 开始VR预览
    async startVRPreview(dialog, model) {
        if (!this.vrSupported) {
            alert('您的设备不支持WebXR VR功能');
            return;
        }

        try {
            // 请求VR会话
            this.vrSession = await navigator.xr.requestSession('immersive-vr');

            // 设置VR渲染
            this.setupVRRendering(dialog, model);

            alert('VR模式启动成功！\n请佩戴VR头显开始体验');

        } catch (error) {
            console.error('VR启动失败:', error);
            alert('VR启动失败，请检查VR设备连接');
        }
    }

    // 设置VR渲染
    setupVRRendering(dialog, model) {
        // VR渲染设置
        console.log('设置VR渲染环境');

        // 模拟VR初始化过程
        const canvas = dialog.querySelector('#vrCanvas');
        const ctx = canvas.getContext('2d');

        // 绘制双眼视图
        this.drawStereoView(ctx, canvas.width, canvas.height);
    }

    // 绘制立体视图
    drawStereoView(ctx, width, height) {
        const eyeWidth = width / 2;

        // 左眼视图
        ctx.save();
        ctx.translate(-10, 0); // 模拟眼间距
        this.drawEyeView(ctx, 0, 0, eyeWidth, height);
        ctx.restore();

        // 右眼视图
        ctx.save();
        ctx.translate(10, 0); // 模拟眼间距
        this.drawEyeView(ctx, eyeWidth, 0, eyeWidth, height);
        ctx.restore();

        // 分隔线
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(eyeWidth, 0);
        ctx.lineTo(eyeWidth, height);
        ctx.stroke();
    }

    // 绘制单眼视图
    drawEyeView(ctx, x, y, width, height) {
        // 剪切区域
        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.clip();

        // 绘制场景
        this.drawMockScene({
            getContext: () => ctx,
            width: width,
            height: height
        });
    }

    // 开始AR预览
    startARPreview(dialog, model) {
        alert('AR预览功能开发中...\n将支持在现实环境中叠加虚拟模型');
    }

    // 生成全景预览
    generatePanorama(dialog, model) {
        alert('全景预览生成功能开发中...\n将生成360度全景漫游体验');
    }

    // 分享VR体验
    shareVRExperience() {
        const shareData = {
            title: '虚拟空间VR体验',
            text: '来体验我设计的虚拟空间！',
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData);
        } else {
            // 复制链接到剪贴板
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('VR体验链接已复制到剪贴板');
            });
        }
    }

    // 模拟的Three.js类（用于演示）
    addModelToScene(model) {
        console.log('添加3D模型到场景');
    }

    startRenderLoop() {
        console.log('开始渲染循环');
    }
}

// 模拟Three.js类
class MockWebGLRenderer {
    constructor(options) {
        this.canvas = options.canvas;
    }
    setSize(width, height) {}
}

class MockScene {}

class MockPerspectiveCamera {
    constructor(fov, aspect, near, far) {
        this.position = { x: 0, y: 0, z: 0, set: (x, y, z) => {
            this.position.x = x;
            this.position.y = y;
            this.position.z = z;
        }};
    }
}

class MockOrbitControls {
    constructor(camera, element) {
        this.camera = camera;
        this.element = element;
    }
}

// 全局VR预览模块实例
window.vrPreviewModule = new VRPreviewModule();