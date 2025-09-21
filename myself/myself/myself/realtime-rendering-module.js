// 实时渲染功能模块

class RealtimeRenderingModule {
    constructor() {
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.canvas = null;
        this.renderLoop = null;
        this.frameCount = 0;
        this.fps = 60;
        this.lastFrameTime = 0;

        // 渲染设置
        this.renderSettings = {
            quality: 'medium',
            shadows: true,
            reflections: true,
            antialiasing: true,
            ambientOcclusion: false,
            motionBlur: false,
            depthOfField: false,
            bloom: false,
            toneMapping: 'aces',
            exposure: 1.0
        };

        // 材质库
        this.materials = {
            concrete: { color: '#CCCCCC', roughness: 0.8, metallic: 0.0, normal: null },
            wood: { color: '#8B4513', roughness: 0.7, metallic: 0.0, normal: null },
            metal: { color: '#C0C0C0', roughness: 0.1, metallic: 1.0, normal: null },
            glass: { color: '#FFFFFF', roughness: 0.0, metallic: 0.0, transparent: true, opacity: 0.3 },
            plastic: { color: '#FF6B6B', roughness: 0.4, metallic: 0.0, normal: null },
            fabric: { color: '#8E44AD', roughness: 0.9, metallic: 0.0, normal: null }
        };

        // 光照预设
        this.lightingPresets = {
            daylight: {
                name: '日光',
                ambient: { color: '#87CEEB', intensity: 0.3 },
                directional: { color: '#FFFFFF', intensity: 0.8, position: [10, 20, 10] },
                environment: 'hdri_daylight.hdr'
            },
            sunset: {
                name: '日落',
                ambient: { color: '#FFB366', intensity: 0.4 },
                directional: { color: '#FF8C42', intensity: 0.6, position: [5, 10, 15] },
                environment: 'hdri_sunset.hdr'
            },
            indoor: {
                name: '室内',
                ambient: { color: '#F0F0F0', intensity: 0.2 },
                point: [
                    { color: '#FFFF99', intensity: 0.5, position: [0, 3, 0] },
                    { color: '#FFFF99', intensity: 0.3, position: [5, 3, 5] }
                ],
                environment: 'hdri_indoor.hdr'
            },
            night: {
                name: '夜晚',
                ambient: { color: '#191970', intensity: 0.1 },
                point: [
                    { color: '#FFFF80', intensity: 0.4, position: [0, 4, 0] }
                ],
                environment: 'hdri_night.hdr'
            }
        };

        this.initializeRenderer();
    }

    // 初始化渲染器
    initializeRenderer() {
        console.log('初始化实时渲染器');
    }

    // 显示渲染设置界面
    showRenderingInterface(containerElement) {
        const renderingInterface = this.createRenderingInterface();
        containerElement.appendChild(renderingInterface);

        // 绑定事件
        this.bindRenderingEvents();

        return renderingInterface;
    }

    // 创建渲染设置界面
    createRenderingInterface() {
        const interface = document.createElement('div');
        interface.className = 'rendering-interface';
        interface.innerHTML = `
            <div class="rendering-layout">
                <!-- 渲染控制面板 -->
                <div class="render-controls">
                    <div class="control-group">
                        <h4>渲染质量</h4>
                        <div class="quality-presets">
                            <button class="quality-btn" data-quality="low">低质量</button>
                            <button class="quality-btn active" data-quality="medium">中等质量</button>
                            <button class="quality-btn" data-quality="high">高质量</button>
                            <button class="quality-btn" data-quality="ultra">超高质量</button>
                        </div>
                        <div class="quality-info">
                            <p id="qualityDescription">平衡性能与视觉效果，适合实时预览</p>
                        </div>
                    </div>

                    <div class="control-group">
                        <h4>渲染特效</h4>
                        <div class="effect-toggles">
                            <label class="effect-toggle">
                                <input type="checkbox" id="shadowsEnabled" checked>
                                <span>阴影</span>
                                <small>动态阴影渲染</small>
                            </label>
                            <label class="effect-toggle">
                                <input type="checkbox" id="reflectionsEnabled" checked>
                                <span>反射</span>
                                <small>实时反射效果</small>
                            </label>
                            <label class="effect-toggle">
                                <input type="checkbox" id="antialiasingEnabled" checked>
                                <span>抗锯齿</span>
                                <small>边缘平滑处理</small>
                            </label>
                            <label class="effect-toggle">
                                <input type="checkbox" id="aoEnabled">
                                <span>环境光遮蔽</span>
                                <small>增强深度感</small>
                            </label>
                            <label class="effect-toggle">
                                <input type="checkbox" id="bloomEnabled">
                                <span>光晕效果</span>
                                <small>光源发光效果</small>
                            </label>
                            <label class="effect-toggle">
                                <input type="checkbox" id="dofEnabled">
                                <span>景深</span>
                                <small>焦点模糊效果</small>
                            </label>
                        </div>
                    </div>

                    <div class="control-group">
                        <h4>色调映射</h4>
                        <div class="tone-mapping">
                            <select id="toneMappingType">
                                <option value="linear">线性</option>
                                <option value="reinhard">Reinhard</option>
                                <option value="aces" selected>ACES</option>
                                <option value="uncharted2">Uncharted 2</option>
                            </select>
                            <div class="exposure-control">
                                <label>曝光:</label>
                                <input type="range" id="exposureSlider" min="0.1" max="3.0" step="0.1" value="1.0">
                                <span id="exposureValue">1.0</span>
                            </div>
                        </div>
                    </div>

                    <div class="control-group">
                        <h4>性能监控</h4>
                        <div class="performance-stats">
                            <div class="stat-item">
                                <span class="stat-label">FPS:</span>
                                <span class="stat-value" id="fpsCounter">60</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">渲染时间:</span>
                                <span class="stat-value" id="renderTime">16ms</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">多边形数:</span>
                                <span class="stat-value" id="polyCount">0</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">绘制调用:</span>
                                <span class="stat-value" id="drawCalls">0</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 光照设置面板 -->
                <div class="lighting-panel">
                    <div class="panel-header">
                        <h4>光照设置</h4>
                        <div class="lighting-presets">
                            ${Object.entries(this.lightingPresets).map(([key, preset]) => `
                                <button class="preset-btn" data-preset="${key}">${preset.name}</button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="lighting-controls">
                        <div class="light-group">
                            <h5>环境光</h5>
                            <div class="light-control">
                                <label>颜色:</label>
                                <input type="color" id="ambientColor" value="#87CEEB">
                            </div>
                            <div class="light-control">
                                <label>强度:</label>
                                <input type="range" id="ambientIntensity" min="0" max="2" step="0.1" value="0.3">
                                <span id="ambientIntensityValue">0.3</span>
                            </div>
                        </div>

                        <div class="light-group">
                            <h5>主光源</h5>
                            <div class="light-control">
                                <label>颜色:</label>
                                <input type="color" id="directionalColor" value="#FFFFFF">
                            </div>
                            <div class="light-control">
                                <label>强度:</label>
                                <input type="range" id="directionalIntensity" min="0" max="3" step="0.1" value="0.8">
                                <span id="directionalIntensityValue">0.8</span>
                            </div>
                            <div class="light-control">
                                <label>方向:</label>
                                <div class="vector-input">
                                    <input type="number" id="lightX" value="10" step="1">
                                    <input type="number" id="lightY" value="20" step="1">
                                    <input type="number" id="lightZ" value="10" step="1">
                                </div>
                            </div>
                        </div>

                        <div class="light-group">
                            <h5>附加光源</h5>
                            <div class="point-lights" id="pointLightsList">
                                <p class="no-lights">点击添加点光源</p>
                            </div>
                            <button class="add-light-btn" onclick="addPointLight()">添加点光源</button>
                        </div>
                    </div>
                </div>

                <!-- 材质库面板 -->
                <div class="materials-panel">
                    <div class="panel-header">
                        <h4>材质库</h4>
                        <button class="create-material-btn" onclick="createNewMaterial()">创建材质</button>
                    </div>

                    <div class="materials-grid">
                        ${Object.entries(this.materials).map(([key, material]) => `
                            <div class="material-card" data-material="${key}">
                                <div class="material-preview" style="background-color: ${material.color};">
                                    <div class="material-properties">
                                        <span class="roughness-indicator" style="opacity: ${material.roughness}">R</span>
                                        <span class="metallic-indicator" style="opacity: ${material.metallic}">M</span>
                                        ${material.transparent ? '<span class="transparent-indicator">T</span>' : ''}
                                    </div>
                                </div>
                                <div class="material-name">${this.getMaterialName(key)}</div>
                                <div class="material-actions">
                                    <button class="apply-btn" onclick="applyMaterial('${key}')">应用</button>
                                    <button class="edit-btn" onclick="editMaterial('${key}')">编辑</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="material-editor" id="materialEditor" style="display: none;">
                        <h5>材质编辑器</h5>
                        <div class="editor-controls">
                            <div class="material-property">
                                <label>基础颜色:</label>
                                <input type="color" id="materialBaseColor" value="#CCCCCC">
                            </div>
                            <div class="material-property">
                                <label>粗糙度:</label>
                                <input type="range" id="materialRoughness" min="0" max="1" step="0.01" value="0.5">
                                <span id="roughnessValue">0.5</span>
                            </div>
                            <div class="material-property">
                                <label>金属度:</label>
                                <input type="range" id="materialMetallic" min="0" max="1" step="0.01" value="0.0">
                                <span id="metallicValue">0.0</span>
                            </div>
                            <div class="material-property">
                                <label>发光强度:</label>
                                <input type="range" id="materialEmission" min="0" max="2" step="0.01" value="0.0">
                                <span id="emissionValue">0.0</span>
                            </div>
                            <div class="material-property">
                                <label>透明度:</label>
                                <input type="range" id="materialOpacity" min="0" max="1" step="0.01" value="1.0">
                                <span id="opacityValue">1.0</span>
                            </div>
                            <div class="editor-actions">
                                <button class="apply-btn" onclick="applyMaterialChanges()">应用更改</button>
                                <button class="cancel-btn" onclick="cancelMaterialEdit()">取消</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 渲染视口 -->
                <div class="render-viewport">
                    <div class="viewport-header">
                        <div class="render-info">
                            <span id="renderMode">实时渲染</span>
                            <span id="renderQuality">中等质量</span>
                        </div>
                        <div class="render-actions">
                            <button class="render-btn" id="pauseRenderBtn" onclick="toggleRendering()">暂停</button>
                            <button class="render-btn" onclick="takeScreenshot()">截图</button>
                            <button class="render-btn" onclick="renderHighQuality()">高质量渲染</button>
                        </div>
                    </div>

                    <div class="render-canvas-container">
                        <canvas id="realtimeCanvas" width="800" height="600"></canvas>
                        <div class="render-overlay">
                            <div class="render-stats">
                                <div class="stat" id="fpsDisplay">FPS: 60</div>
                                <div class="stat" id="msDisplay">16ms</div>
                            </div>
                            <div class="render-progress" id="renderProgress" style="display: none;">
                                <div class="progress-bar">
                                    <div class="progress-fill" id="progressFill"></div>
                                </div>
                                <span id="progressText">渲染中... 0%</span>
                            </div>
                        </div>
                    </div>

                    <div class="camera-controls">
                        <div class="camera-info">
                            <span>相机位置: <span id="cameraPosition">X:0 Y:5 Z:10</span></span>
                            <span>目标点: <span id="cameraTarget">X:0 Y:0 Z:0</span></span>
                        </div>
                        <div class="camera-presets">
                            <button class="camera-btn" onclick="setCameraView('home')">首页视角</button>
                            <button class="camera-btn" onclick="setCameraView('top')">俯视</button>
                            <button class="camera-btn" onclick="setCameraView('front')">正视</button>
                            <button class="camera-btn" onclick="setCameraView('perspective')">透视</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        return interface;
    }

    // 获取材质名称
    getMaterialName(key) {
        const names = {
            concrete: '混凝土',
            wood: '木材',
            metal: '金属',
            glass: '玻璃',
            plastic: '塑料',
            fabric: '布料'
        };
        return names[key] || key;
    }

    // 绑定渲染事件
    bindRenderingEvents() {
        // 质量预设按钮
        document.querySelectorAll('.quality-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const quality = e.target.dataset.quality;
                this.setRenderQuality(quality);
            });
        });

        // 效果开关
        ['shadows', 'reflections', 'antialiasing', 'ao', 'bloom', 'dof'].forEach(effect => {
            const checkbox = document.getElementById(`${effect}Enabled`);
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    this.toggleRenderEffect(effect, e.target.checked);
                });
            }
        });

        // 光照预设
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const preset = e.target.dataset.preset;
                this.applyLightingPreset(preset);
            });
        });

        // 曝光滑块
        const exposureSlider = document.getElementById('exposureSlider');
        const exposureValue = document.getElementById('exposureValue');
        if (exposureSlider && exposureValue) {
            exposureSlider.addEventListener('input', (e) => {
                const value = e.target.value;
                exposureValue.textContent = value;
                this.setExposure(parseFloat(value));
            });
        }

        // 环境光控制
        const ambientIntensity = document.getElementById('ambientIntensity');
        const ambientIntensityValue = document.getElementById('ambientIntensityValue');
        if (ambientIntensity && ambientIntensityValue) {
            ambientIntensity.addEventListener('input', (e) => {
                const value = e.target.value;
                ambientIntensityValue.textContent = value;
                this.updateAmbientLight();
            });
        }

        // 主光源控制
        const directionalIntensity = document.getElementById('directionalIntensity');
        const directionalIntensityValue = document.getElementById('directionalIntensityValue');
        if (directionalIntensity && directionalIntensityValue) {
            directionalIntensity.addEventListener('input', (e) => {
                const value = e.target.value;
                directionalIntensityValue.textContent = value;
                this.updateDirectionalLight();
            });
        }

        // 材质卡片点击
        document.querySelectorAll('.material-card').forEach(card => {
            card.addEventListener('click', (e) => {
                document.querySelectorAll('.material-card').forEach(c => c.classList.remove('selected'));
                e.currentTarget.classList.add('selected');
            });
        });

        // 开始渲染循环
        this.startRenderLoop();
    }

    // 设置渲染质量
    setRenderQuality(quality) {
        document.querySelectorAll('.quality-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-quality="${quality}"]`).classList.add('active');

        this.renderSettings.quality = quality;

        const descriptions = {
            low: '优先性能，适合低端设备和快速预览',
            medium: '平衡性能与视觉效果，适合实时预览',
            high: '高视觉质量，适合最终预览',
            ultra: '最高质量，适合最终渲染和展示'
        };

        document.getElementById('qualityDescription').textContent = descriptions[quality];
        document.getElementById('renderQuality').textContent = this.getQualityName(quality);

        // 应用质量设置
        this.applyQualitySettings(quality);
    }

    // 获取质量名称
    getQualityName(quality) {
        const names = {
            low: '低质量',
            medium: '中等质量',
            high: '高质量',
            ultra: '超高质量'
        };
        return names[quality] || quality;
    }

    // 应用质量设置
    applyQualitySettings(quality) {
        const settings = {
            low: { resolution: 0.5, shadows: false, reflections: false, ao: false },
            medium: { resolution: 0.75, shadows: true, reflections: false, ao: false },
            high: { resolution: 1.0, shadows: true, reflections: true, ao: true },
            ultra: { resolution: 1.5, shadows: true, reflections: true, ao: true }
        };

        const qualitySettings = settings[quality];
        Object.assign(this.renderSettings, qualitySettings);

        console.log(`应用渲染质量: ${quality}`, qualitySettings);
    }

    // 切换渲染效果
    toggleRenderEffect(effect, enabled) {
        this.renderSettings[effect] = enabled;
        console.log(`${effect}: ${enabled ? '开启' : '关闭'}`);

        // 更新渲染器设置
        this.updateRendererSettings();
    }

    // 应用光照预设
    applyLightingPreset(presetKey) {
        const preset = this.lightingPresets[presetKey];
        if (!preset) return;

        // 更新UI控件
        if (preset.ambient) {
            document.getElementById('ambientColor').value = preset.ambient.color;
            document.getElementById('ambientIntensity').value = preset.ambient.intensity;
            document.getElementById('ambientIntensityValue').textContent = preset.ambient.intensity;
        }

        if (preset.directional) {
            document.getElementById('directionalColor').value = preset.directional.color;
            document.getElementById('directionalIntensity').value = preset.directional.intensity;
            document.getElementById('directionalIntensityValue').textContent = preset.directional.intensity;

            const [x, y, z] = preset.directional.position;
            document.getElementById('lightX').value = x;
            document.getElementById('lightY').value = y;
            document.getElementById('lightZ').value = z;
        }

        // 更新按钮状态
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-preset="${presetKey}"]`).classList.add('active');

        console.log(`应用光照预设: ${preset.name}`);
    }

    // 设置曝光
    setExposure(value) {
        this.renderSettings.exposure = value;
        console.log(`设置曝光: ${value}`);
    }

    // 更新环境光
    updateAmbientLight() {
        const color = document.getElementById('ambientColor').value;
        const intensity = parseFloat(document.getElementById('ambientIntensity').value);

        console.log(`更新环境光: ${color}, 强度: ${intensity}`);
    }

    // 更新主光源
    updateDirectionalLight() {
        const color = document.getElementById('directionalColor').value;
        const intensity = parseFloat(document.getElementById('directionalIntensity').value);
        const x = parseInt(document.getElementById('lightX').value);
        const y = parseInt(document.getElementById('lightY').value);
        const z = parseInt(document.getElementById('lightZ').value);

        console.log(`更新主光源: ${color}, 强度: ${intensity}, 位置: [${x}, ${y}, ${z}]`);
    }

    // 更新渲染器设置
    updateRendererSettings() {
        console.log('更新渲染器设置', this.renderSettings);
    }

    // 开始渲染循环
    startRenderLoop() {
        const canvas = document.getElementById('realtimeCanvas');
        if (!canvas) return;

        this.canvas = canvas;
        this.isRendering = true;

        // 初始化模拟3D场景
        this.initMockScene(canvas);

        // 开始渲染循环
        this.renderLoop = setInterval(() => {
            this.render();
        }, 1000 / this.fps);

        console.log('开始实时渲染循环');
    }

    // 初始化模拟场景
    initMockScene(canvas) {
        const ctx = canvas.getContext('2d');

        // 绘制基础场景
        this.drawMockRealtimeScene(ctx, canvas);

        // 开始动画
        this.animateScene(ctx, canvas);
    }

    // 绘制模拟实时场景
    drawMockRealtimeScene(ctx, canvas) {
        // 渐变背景
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 地面
        const groundGradient = ctx.createLinearGradient(0, canvas.height * 0.7, 0, canvas.height);
        groundGradient.addColorStop(0, '#D3D3D3');
        groundGradient.addColorStop(1, '#A9A9A9');
        ctx.fillStyle = groundGradient;
        ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);

        // 房间结构
        this.drawRoom(ctx, canvas);

        // 光照效果
        this.drawLightingEffects(ctx, canvas);

        // 阴影
        if (this.renderSettings.shadows) {
            this.drawShadows(ctx, canvas);
        }

        // 反射
        if (this.renderSettings.reflections) {
            this.drawReflections(ctx, canvas);
        }
    }

    // 绘制房间
    drawRoom(ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height * 0.6;

        // 后墙
        ctx.fillStyle = '#E8E8E8';
        ctx.fillRect(centerX - 150, centerY - 100, 300, 150);

        // 左墙
        ctx.fillStyle = '#D0D0D0';
        ctx.beginPath();
        ctx.moveTo(centerX - 150, centerY - 100);
        ctx.lineTo(centerX - 200, centerY - 120);
        ctx.lineTo(centerX - 200, centerY + 30);
        ctx.lineTo(centerX - 150, centerY + 50);
        ctx.closePath();
        ctx.fill();

        // 右墙
        ctx.fillStyle = '#C8C8C8';
        ctx.beginPath();
        ctx.moveTo(centerX + 150, centerY - 100);
        ctx.lineTo(centerX + 200, centerY - 120);
        ctx.lineTo(centerX + 200, centerY + 30);
        ctx.lineTo(centerX + 150, centerY + 50);
        ctx.closePath();
        ctx.fill();

        // 地面
        ctx.fillStyle = '#F0F0F0';
        ctx.beginPath();
        ctx.moveTo(centerX - 150, centerY + 50);
        ctx.lineTo(centerX - 200, centerY + 30);
        ctx.lineTo(centerX + 200, centerY + 30);
        ctx.lineTo(centerX + 150, centerY + 50);
        ctx.closePath();
        ctx.fill();
    }

    // 绘制光照效果
    drawLightingEffects(ctx, canvas) {
        // 创建光源效果
        const lightX = canvas.width * 0.3;
        const lightY = canvas.height * 0.2;

        const lightGradient = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, 150);
        lightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        lightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = lightGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 绘制阴影
    drawShadows(ctx, canvas) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';

        // 家具阴影示例
        ctx.fillRect(canvas.width / 2 - 40, canvas.height * 0.72, 80, 15);
        ctx.fillRect(canvas.width / 2 + 60, canvas.height * 0.72, 40, 10);
    }

    // 绘制反射
    drawReflections(ctx, canvas) {
        if (!this.renderSettings.reflections) return;

        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.scale(1, -0.3);
        ctx.translate(0, -canvas.height * 1.4);

        // 绘制简化的反射
        this.drawRoom(ctx, canvas);

        ctx.restore();
    }

    // 动画场景
    animateScene(ctx, canvas) {
        let frame = 0;

        const animate = () => {
            if (!this.isRendering) return;

            // 清除上一帧
            this.drawMockRealtimeScene(ctx, canvas);

            // 添加动态元素
            const time = Date.now() * 0.001;

            // 旋转的立方体
            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height * 0.5);
            ctx.rotate(time * 0.5);

            // 立方体
            ctx.fillStyle = `hsl(${time * 50 % 360}, 70%, 60%)`;
            ctx.fillRect(-25, -25, 50, 50);

            ctx.restore();

            // 更新性能统计
            this.updatePerformanceStats();

            frame++;
            if (this.isRendering) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    // 更新性能统计
    updatePerformanceStats() {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        const fps = Math.round(1000 / deltaTime);
        const ms = Math.round(deltaTime);

        // 更新显示
        document.getElementById('fpsCounter').textContent = fps;
        document.getElementById('renderTime').textContent = `${ms}ms`;
        document.getElementById('fpsDisplay').textContent = `FPS: ${fps}`;
        document.getElementById('msDisplay').textContent = `${ms}ms`;

        // 更新多边形数（模拟）
        document.getElementById('polyCount').textContent = Math.floor(Math.random() * 1000 + 5000);
        document.getElementById('drawCalls').textContent = Math.floor(Math.random() * 20 + 80);
    }

    // 渲染函数
    render() {
        if (!this.isRendering) return;

        this.frameCount++;

        // 模拟渲染处理
        console.log(`渲染帧 ${this.frameCount}`);
    }

    // 暂停/恢复渲染
    toggleRendering() {
        this.isRendering = !this.isRendering;

        const btn = document.getElementById('pauseRenderBtn');
        if (btn) {
            btn.textContent = this.isRendering ? '暂停' : '恢复';
        }

        if (this.isRendering) {
            this.startRenderLoop();
        } else {
            if (this.renderLoop) {
                clearInterval(this.renderLoop);
                this.renderLoop = null;
            }
        }

        console.log(`渲染 ${this.isRendering ? '恢复' : '暂停'}`);
    }

    // 截图功能
    takeScreenshot() {
        const canvas = document.getElementById('realtimeCanvas');
        if (!canvas) return;

        const link = document.createElement('a');
        link.download = `screenshot_${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();

        console.log('截图已保存');
    }

    // 高质量渲染
    renderHighQuality() {
        console.log('开始高质量渲染...');

        const progressElement = document.getElementById('renderProgress');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (progressElement) {
            progressElement.style.display = 'block';
        }

        let progress = 0;
        const renderInterval = setInterval(() => {
            progress += Math.random() * 15 + 5;

            if (progress >= 100) {
                progress = 100;
                clearInterval(renderInterval);

                setTimeout(() => {
                    if (progressElement) {
                        progressElement.style.display = 'none';
                    }
                    alert('高质量渲染完成！');
                }, 500);
            }

            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
            if (progressText) {
                progressText.textContent = `渲染中... ${Math.round(progress)}%`;
            }
        }, 200);
    }
}

// 全局函数
window.addPointLight = function() {
    const lightsList = document.getElementById('pointLightsList');
    const noLights = lightsList.querySelector('.no-lights');

    if (noLights) {
        noLights.remove();
    }

    const lightId = `pointLight_${Date.now()}`;
    const lightElement = document.createElement('div');
    lightElement.className = 'point-light-item';
    lightElement.innerHTML = `
        <div class="light-header">
            <span>点光源 ${lightsList.children.length + 1}</span>
            <button class="remove-light-btn" onclick="removePointLight('${lightId}')">&times;</button>
        </div>
        <div class="light-controls">
            <div class="light-control">
                <label>颜色:</label>
                <input type="color" value="#FFFF99">
            </div>
            <div class="light-control">
                <label>强度:</label>
                <input type="range" min="0" max="2" step="0.1" value="0.5">
            </div>
            <div class="light-control">
                <label>位置:</label>
                <div class="vector-input">
                    <input type="number" value="0" step="1">
                    <input type="number" value="3" step="1">
                    <input type="number" value="0" step="1">
                </div>
            </div>
        </div>
    `;
    lightElement.id = lightId;

    lightsList.appendChild(lightElement);
    console.log('添加点光源');
};

window.removePointLight = function(lightId) {
    const lightElement = document.getElementById(lightId);
    if (lightElement) {
        lightElement.remove();
    }

    const lightsList = document.getElementById('pointLightsList');
    if (lightsList.children.length === 0) {
        lightsList.innerHTML = '<p class="no-lights">点击添加点光源</p>';
    }

    console.log('删除点光源');
};

window.applyMaterial = function(materialKey) {
    console.log(`应用材质: ${materialKey}`);

    // 显示应用效果
    const card = document.querySelector(`[data-material="${materialKey}"]`);
    if (card) {
        card.classList.add('applied');
        setTimeout(() => card.classList.remove('applied'), 1000);
    }
};

window.editMaterial = function(materialKey) {
    const material = realtimeRenderingModule.materials[materialKey];
    if (!material) return;

    const editor = document.getElementById('materialEditor');
    if (editor) {
        editor.style.display = 'block';
        editor.dataset.editingMaterial = materialKey;

        // 加载材质属性到编辑器
        document.getElementById('materialBaseColor').value = material.color;
        document.getElementById('materialRoughness').value = material.roughness;
        document.getElementById('roughnessValue').textContent = material.roughness;
        document.getElementById('materialMetallic').value = material.metallic;
        document.getElementById('metallicValue').textContent = material.metallic;
        document.getElementById('materialOpacity').value = material.opacity || 1.0;
        document.getElementById('opacityValue').textContent = material.opacity || 1.0;
    }

    console.log(`编辑材质: ${materialKey}`);
};

window.createNewMaterial = function() {
    const materialName = prompt('请输入材质名称:');
    if (!materialName) return;

    const newMaterial = {
        color: '#808080',
        roughness: 0.5,
        metallic: 0.0,
        opacity: 1.0
    };

    realtimeRenderingModule.materials[materialName] = newMaterial;
    console.log(`创建新材质: ${materialName}`);
};

window.applyMaterialChanges = function() {
    const editor = document.getElementById('materialEditor');
    const materialKey = editor.dataset.editingMaterial;

    if (materialKey && realtimeRenderingModule.materials[materialKey]) {
        const material = realtimeRenderingModule.materials[materialKey];

        material.color = document.getElementById('materialBaseColor').value;
        material.roughness = parseFloat(document.getElementById('materialRoughness').value);
        material.metallic = parseFloat(document.getElementById('materialMetallic').value);
        material.opacity = parseFloat(document.getElementById('materialOpacity').value);

        // 更新材质卡片显示
        const card = document.querySelector(`[data-material="${materialKey}"]`);
        if (card) {
            const preview = card.querySelector('.material-preview');
            preview.style.backgroundColor = material.color;
        }

        editor.style.display = 'none';
        console.log(`材质 ${materialKey} 已更新`);
    }
};

window.cancelMaterialEdit = function() {
    const editor = document.getElementById('materialEditor');
    editor.style.display = 'none';
};

window.toggleRendering = function() {
    realtimeRenderingModule.toggleRendering();
};

window.takeScreenshot = function() {
    realtimeRenderingModule.takeScreenshot();
};

window.renderHighQuality = function() {
    realtimeRenderingModule.renderHighQuality();
};

window.setCameraView = function(viewType) {
    const positions = {
        home: { position: 'X:0 Y:5 Z:10', target: 'X:0 Y:0 Z:0' },
        top: { position: 'X:0 Y:15 Z:0', target: 'X:0 Y:0 Z:0' },
        front: { position: 'X:0 Y:5 Z:15', target: 'X:0 Y:0 Z:0' },
        perspective: { position: 'X:10 Y:8 Z:10', target: 'X:0 Y:0 Z:0' }
    };

    const view = positions[viewType];
    if (view) {
        document.getElementById('cameraPosition').textContent = view.position;
        document.getElementById('cameraTarget').textContent = view.target;
    }

    // 更新相机按钮状态
    document.querySelectorAll('.camera-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    console.log(`设置相机视角: ${viewType}`);
};

// 全局实时渲染模块实例
window.realtimeRenderingModule = new RealtimeRenderingModule();