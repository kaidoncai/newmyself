// 3D建模功能模块

class ThreeDModelingModule {
    constructor() {
        this.scene = null;
        this.geometryLibrary = {};
        this.modelingTools = {};
        this.activeGeometry = null;
        this.selectionMode = 'object'; // 'object', 'face', 'edge', 'vertex'
        this.editMode = 'select'; // 'select', 'extrude', 'scale', 'rotate', 'move'

        // 几何体库
        this.primitives = {
            cube: { name: '立方体', icon: '⬜', params: ['width', 'height', 'depth'] },
            sphere: { name: '球体', icon: '⚪', params: ['radius', 'segments'] },
            cylinder: { name: '圆柱体', icon: '⚫', params: ['radius', 'height', 'segments'] },
            plane: { name: '平面', icon: '▭', params: ['width', 'height'] },
            cone: { name: '圆锥体', icon: '🔺', params: ['radius', 'height', 'segments'] },
            torus: { name: '圆环体', icon: '⭕', params: ['radius', 'tube', 'segments'] }
        };

        // 建筑元素库
        this.architecturalElements = {
            wall: { name: '墙体', icon: '🧱', params: ['length', 'height', 'thickness'] },
            door: { name: '门', icon: '🚪', params: ['width', 'height', 'thickness'] },
            window: { name: '窗户', icon: '🪟', params: ['width', 'height', 'depth'] },
            stairs: { name: '楼梯', icon: '🪜', params: ['width', 'length', 'steps', 'riserHeight'] },
            column: { name: '柱子', icon: '🏛️', params: ['radius', 'height', 'segments'] },
            beam: { name: '梁', icon: '➖', params: ['width', 'height', 'length'] }
        };

        // 家具元素库
        this.furnitureElements = {
            table: { name: '桌子', icon: '🪑', params: ['width', 'depth', 'height'] },
            chair: { name: '椅子', icon: '💺', params: ['width', 'depth', 'height'] },
            bed: { name: '床', icon: '🛏️', params: ['width', 'length', 'height'] },
            sofa: { name: '沙发', icon: '🛋️', params: ['width', 'depth', 'height'] },
            cabinet: { name: '柜子', icon: '🗄️', params: ['width', 'depth', 'height'] },
            shelf: { name: '书架', icon: '📚', params: ['width', 'depth', 'height', 'shelves'] }
        };

        this.initializeModelingTools();
    }

    // 初始化建模工具
    initializeModelingTools() {
        this.modelingTools = {
            selection: new SelectionTool(),
            transformation: new TransformationTool(),
            extrusion: new ExtrusionTool(),
            boolean: new BooleanTool(),
            subdivision: new SubdivisionTool(),
            measurement: new MeasurementTool()
        };
    }

    // 显示3D建模界面
    show3DModelingInterface(containerElement) {
        const interface3D = this.create3DInterface();
        containerElement.appendChild(interface3D);

        // 初始化3D视口
        this.initialize3DViewport();

        // 绑定事件
        this.bind3DEvents();

        return interface3D;
    }

    // 创建3D建模界面
    create3DInterface() {
        const interface3D = document.createElement('div');
        interface3D.className = 'modeling-interface';
        interface3D.innerHTML = `
            <div class="modeling-layout">
                <!-- 工具栏 -->
                <div class="modeling-toolbar">
                    <div class="tool-group">
                        <h4>选择工具</h4>
                        <div class="tool-buttons">
                            <button class="tool-btn active" data-tool="select" title="选择工具">
                                <span class="tool-icon">🖱️</span>
                                <span class="tool-name">选择</span>
                            </button>
                            <button class="tool-btn" data-tool="move" title="移动工具">
                                <span class="tool-icon">✋</span>
                                <span class="tool-name">移动</span>
                            </button>
                            <button class="tool-btn" data-tool="rotate" title="旋转工具">
                                <span class="tool-icon">🔄</span>
                                <span class="tool-name">旋转</span>
                            </button>
                            <button class="tool-btn" data-tool="scale" title="缩放工具">
                                <span class="tool-icon">📏</span>
                                <span class="tool-name">缩放</span>
                            </button>
                        </div>
                    </div>

                    <div class="tool-group">
                        <h4>创建工具</h4>
                        <div class="tool-buttons">
                            <button class="tool-btn" data-tool="primitive" title="基础几何体">
                                <span class="tool-icon">⬜</span>
                                <span class="tool-name">几何体</span>
                            </button>
                            <button class="tool-btn" data-tool="extrude" title="拉伸工具">
                                <span class="tool-icon">↗️</span>
                                <span class="tool-name">拉伸</span>
                            </button>
                            <button class="tool-btn" data-tool="boolean" title="布尔运算">
                                <span class="tool-icon">🔗</span>
                                <span class="tool-name">布尔</span>
                            </button>
                            <button class="tool-btn" data-tool="array" title="阵列复制">
                                <span class="tool-icon">📋</span>
                                <span class="tool-name">阵列</span>
                            </button>
                        </div>
                    </div>

                    <div class="tool-group">
                        <h4>修改工具</h4>
                        <div class="tool-buttons">
                            <button class="tool-btn" data-tool="subdivide" title="细分表面">
                                <span class="tool-icon">🔷</span>
                                <span class="tool-name">细分</span>
                            </button>
                            <button class="tool-btn" data-tool="mirror" title="镜像">
                                <span class="tool-icon">🪞</span>
                                <span class="tool-name">镜像</span>
                            </button>
                            <button class="tool-btn" data-tool="bevel" title="倒角">
                                <span class="tool-icon">💎</span>
                                <span class="tool-name">倒角</span>
                            </button>
                            <button class="tool-btn" data-tool="shell" title="壳化">
                                <span class="tool-icon">🥚</span>
                                <span class="tool-name">壳化</span>
                            </button>
                        </div>
                    </div>

                    <div class="tool-group">
                        <h4>测量工具</h4>
                        <div class="tool-buttons">
                            <button class="tool-btn" data-tool="measure" title="测量距离">
                                <span class="tool-icon">📐</span>
                                <span class="tool-name">测量</span>
                            </button>
                            <button class="tool-btn" data-tool="angle" title="测量角度">
                                <span class="tool-icon">📐</span>
                                <span class="tool-name">角度</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 3D视口 -->
                <div class="modeling-viewport">
                    <div class="viewport-header">
                        <div class="viewport-info">
                            <span id="viewportMode">透视视图</span>
                            <span id="selectionInfo">未选择对象</span>
                        </div>
                        <div class="viewport-controls">
                            <button class="view-btn" data-view="perspective">透视</button>
                            <button class="view-btn" data-view="top">俯视</button>
                            <button class="view-btn" data-view="front">正视</button>
                            <button class="view-btn" data-view="right">右视</button>
                            <button class="view-btn" data-view="isometric">等轴测</button>
                        </div>
                    </div>
                    <div class="viewport-canvas">
                        <canvas id="modeling3DCanvas" width="800" height="600"></canvas>
                        <div class="viewport-overlay">
                            <div class="coordinate-system">
                                <div class="axis-x">X</div>
                                <div class="axis-y">Y</div>
                                <div class="axis-z">Z</div>
                            </div>
                            <div class="grid-info">网格: 1m</div>
                        </div>
                    </div>
                    <div class="viewport-status">
                        <span id="cursorPosition">X: 0.00, Y: 0.00, Z: 0.00</span>
                        <span id="selectionCount">对象: 0</span>
                        <span id="renderStats">面数: 0</span>
                    </div>
                </div>

                <!-- 属性面板 -->
                <div class="properties-panel">
                    <div class="panel-tabs">
                        <button class="tab-btn active" data-tab="object">对象</button>
                        <button class="tab-btn" data-tab="transform">变换</button>
                        <button class="tab-btn" data-tab="material">材质</button>
                        <button class="tab-btn" data-tab="modifier">修改器</button>
                    </div>

                    <div class="tab-content">
                        <!-- 对象属性 -->
                        <div id="objectTab" class="tab-panel active">
                            <div class="property-group">
                                <h5>对象信息</h5>
                                <div class="property-item">
                                    <label>名称:</label>
                                    <input type="text" id="objectName" placeholder="未命名对象">
                                </div>
                                <div class="property-item">
                                    <label>类型:</label>
                                    <span id="objectType">无</span>
                                </div>
                                <div class="property-item">
                                    <label>可见性:</label>
                                    <input type="checkbox" id="objectVisible" checked>
                                </div>
                                <div class="property-item">
                                    <label>锁定:</label>
                                    <input type="checkbox" id="objectLocked">
                                </div>
                            </div>

                            <div class="property-group">
                                <h5>几何体信息</h5>
                                <div class="property-item">
                                    <label>顶点数:</label>
                                    <span id="vertexCount">0</span>
                                </div>
                                <div class="property-item">
                                    <label>边数:</label>
                                    <span id="edgeCount">0</span>
                                </div>
                                <div class="property-item">
                                    <label>面数:</label>
                                    <span id="faceCount">0</span>
                                </div>
                            </div>
                        </div>

                        <!-- 变换属性 -->
                        <div id="transformTab" class="tab-panel">
                            <div class="property-group">
                                <h5>位置</h5>
                                <div class="vector-input">
                                    <div class="vector-component">
                                        <label>X:</label>
                                        <input type="number" id="positionX" value="0" step="0.01">
                                    </div>
                                    <div class="vector-component">
                                        <label>Y:</label>
                                        <input type="number" id="positionY" value="0" step="0.01">
                                    </div>
                                    <div class="vector-component">
                                        <label>Z:</label>
                                        <input type="number" id="positionZ" value="0" step="0.01">
                                    </div>
                                </div>
                            </div>

                            <div class="property-group">
                                <h5>旋转</h5>
                                <div class="vector-input">
                                    <div class="vector-component">
                                        <label>X:</label>
                                        <input type="number" id="rotationX" value="0" step="1">
                                    </div>
                                    <div class="vector-component">
                                        <label>Y:</label>
                                        <input type="number" id="rotationY" value="0" step="1">
                                    </div>
                                    <div class="vector-component">
                                        <label>Z:</label>
                                        <input type="number" id="rotationZ" value="0" step="1">
                                    </div>
                                </div>
                            </div>

                            <div class="property-group">
                                <h5>缩放</h5>
                                <div class="vector-input">
                                    <div class="vector-component">
                                        <label>X:</label>
                                        <input type="number" id="scaleX" value="1" step="0.01">
                                    </div>
                                    <div class="vector-component">
                                        <label>Y:</label>
                                        <input type="number" id="scaleY" value="1" step="0.01">
                                    </div>
                                    <div class="vector-component">
                                        <label>Z:</label>
                                        <input type="number" id="scaleZ" value="1" step="0.01">
                                    </div>
                                </div>
                                <div class="transform-actions">
                                    <button class="action-btn" onclick="resetTransform()">重置变换</button>
                                    <button class="action-btn" onclick="applyTransform()">应用变换</button>
                                </div>
                            </div>
                        </div>

                        <!-- 材质属性 -->
                        <div id="materialTab" class="tab-panel">
                            <div class="property-group">
                                <h5>基础材质</h5>
                                <div class="property-item">
                                    <label>材质名称:</label>
                                    <input type="text" id="materialName" placeholder="默认材质">
                                </div>
                                <div class="property-item">
                                    <label>基础颜色:</label>
                                    <input type="color" id="baseColor" value="#808080">
                                </div>
                                <div class="property-item">
                                    <label>金属度:</label>
                                    <input type="range" id="metallic" min="0" max="1" step="0.01" value="0">
                                </div>
                                <div class="property-item">
                                    <label>粗糙度:</label>
                                    <input type="range" id="roughness" min="0" max="1" step="0.01" value="0.5">
                                </div>
                                <div class="property-item">
                                    <label>发光强度:</label>
                                    <input type="range" id="emission" min="0" max="2" step="0.01" value="0">
                                </div>
                            </div>

                            <div class="property-group">
                                <h5>纹理贴图</h5>
                                <div class="texture-slots">
                                    <div class="texture-slot">
                                        <label>漫反射贴图:</label>
                                        <div class="texture-input">
                                            <input type="file" id="diffuseTexture" accept="image/*">
                                            <div class="texture-preview" id="diffusePreview"></div>
                                        </div>
                                    </div>
                                    <div class="texture-slot">
                                        <label>法线贴图:</label>
                                        <div class="texture-input">
                                            <input type="file" id="normalTexture" accept="image/*">
                                            <div class="texture-preview" id="normalPreview"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 修改器属性 -->
                        <div id="modifierTab" class="tab-panel">
                            <div class="property-group">
                                <h5>修改器堆栈</h5>
                                <div class="modifier-list" id="modifierList">
                                    <p class="no-modifiers">当前无修改器</p>
                                </div>
                                <div class="modifier-actions">
                                    <select id="modifierType">
                                        <option value="">选择修改器</option>
                                        <option value="subdivide">细分表面</option>
                                        <option value="mirror">镜像</option>
                                        <option value="array">阵列</option>
                                        <option value="bevel">倒角</option>
                                        <option value="solidify">实体化</option>
                                    </select>
                                    <button class="action-btn" onclick="addModifier()">添加修改器</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 元素库面板 -->
            <div class="elements-library">
                <div class="library-tabs">
                    <button class="lib-tab active" data-library="primitives">基础几何体</button>
                    <button class="lib-tab" data-library="architectural">建筑元素</button>
                    <button class="lib-tab" data-library="furniture">家具元素</button>
                </div>

                <div class="library-content">
                    <!-- 基础几何体库 -->
                    <div id="primitivesLibrary" class="library-panel active">
                        <div class="element-grid">
                            ${Object.entries(this.primitives).map(([key, primitive]) => `
                                <div class="element-item" data-type="primitive" data-key="${key}">
                                    <div class="element-icon">${primitive.icon}</div>
                                    <div class="element-name">${primitive.name}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 建筑元素库 -->
                    <div id="architecturalLibrary" class="library-panel">
                        <div class="element-grid">
                            ${Object.entries(this.architecturalElements).map(([key, element]) => `
                                <div class="element-item" data-type="architectural" data-key="${key}">
                                    <div class="element-icon">${element.icon}</div>
                                    <div class="element-name">${element.name}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 家具元素库 -->
                    <div id="furnitureLibrary" class="library-panel">
                        <div class="element-grid">
                            ${Object.entries(this.furnitureElements).map(([key, element]) => `
                                <div class="element-item" data-type="furniture" data-key="${key}">
                                    <div class="element-icon">${element.icon}</div>
                                    <div class="element-name">${element.name}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        return interface3D;
    }

    // 初始化3D视口
    initialize3DViewport() {
        const canvas = document.getElementById('modeling3DCanvas');
        if (!canvas) return;

        // 模拟3D场景初始化
        this.scene = new MockThreeJSScene();
        this.drawMock3DScene(canvas);

        // 设置画布事件
        this.setupCanvasEvents(canvas);
    }

    // 绘制模拟3D场景
    drawMock3DScene(canvas) {
        const ctx = canvas.getContext('2d');

        // 清空画布
        ctx.fillStyle = '#2C3E50';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制网格
        this.drawGrid(ctx, canvas);

        // 绘制坐标轴
        this.drawCoordinateAxes(ctx, canvas);

        // 绘制默认立方体
        this.drawMockCube(ctx, canvas);

        // 添加文字提示
        ctx.fillStyle = 'white';
        ctx.font = '14px Arial';
        ctx.fillText('3D建模视口 - 拖拽鼠标旋转视角', 20, 30);
        ctx.font = '12px Arial';
        ctx.fillText('按住Shift+拖拽: 平移视角 | 滚轮: 缩放', 20, 50);
    }

    // 绘制网格
    drawGrid(ctx, canvas) {
        ctx.strokeStyle = '#34495E';
        ctx.lineWidth = 1;

        const gridSize = 50;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // 绘制网格线
        for (let x = 0; x <= canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }

        for (let y = 0; y <= canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // 突出显示中心线
        ctx.strokeStyle = '#4A5568';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(canvas.width, centerY);
        ctx.stroke();
    }

    // 绘制坐标轴
    drawCoordinateAxes(ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const axisLength = 80;

        // X轴 (红色)
        ctx.strokeStyle = '#E74C3C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + axisLength, centerY + 20);
        ctx.stroke();

        // Y轴 (绿色)
        ctx.strokeStyle = '#2ECC71';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX - 20, centerY - axisLength);
        ctx.stroke();

        // Z轴 (蓝色)
        ctx.strokeStyle = '#3498DB';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX, centerY - axisLength);
        ctx.stroke();

        // 坐标轴标签
        ctx.fillStyle = '#E74C3C';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('X', centerX + axisLength + 10, centerY + 25);

        ctx.fillStyle = '#2ECC71';
        ctx.fillText('Y', centerX - 30, centerY - axisLength - 10);

        ctx.fillStyle = '#3498DB';
        ctx.fillText('Z', centerX + 10, centerY - axisLength - 10);
    }

    // 绘制模拟立方体
    drawMockCube(ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // 立方体顶点
        const vertices = [
            [centerX - 50, centerY - 30], // 前面左上
            [centerX + 50, centerY - 30], // 前面右上
            [centerX + 50, centerY + 70], // 前面右下
            [centerX - 50, centerY + 70], // 前面左下
            [centerX - 20, centerY - 60], // 后面左上
            [centerX + 80, centerY - 60], // 后面右上
            [centerX + 80, centerY + 40], // 后面右下
            [centerX - 20, centerY + 40]  // 后面左下
        ];

        // 绘制立方体面
        ctx.fillStyle = 'rgba(52, 152, 219, 0.7)';
        ctx.strokeStyle = '#2980B9';
        ctx.lineWidth = 2;

        // 前面
        ctx.beginPath();
        ctx.moveTo(vertices[0][0], vertices[0][1]);
        ctx.lineTo(vertices[1][0], vertices[1][1]);
        ctx.lineTo(vertices[2][0], vertices[2][1]);
        ctx.lineTo(vertices[3][0], vertices[3][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 右面
        ctx.fillStyle = 'rgba(52, 152, 219, 0.5)';
        ctx.beginPath();
        ctx.moveTo(vertices[1][0], vertices[1][1]);
        ctx.lineTo(vertices[5][0], vertices[5][1]);
        ctx.lineTo(vertices[6][0], vertices[6][1]);
        ctx.lineTo(vertices[2][0], vertices[2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 顶面
        ctx.fillStyle = 'rgba(52, 152, 219, 0.6)';
        ctx.beginPath();
        ctx.moveTo(vertices[0][0], vertices[0][1]);
        ctx.lineTo(vertices[4][0], vertices[4][1]);
        ctx.lineTo(vertices[5][0], vertices[5][1]);
        ctx.lineTo(vertices[1][0], vertices[1][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // 设置画布事件
    setupCanvasEvents(canvas) {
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
            // 更新光标位置显示
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.updateCursorPosition(x, y);

            if (isMouseDown) {
                const deltaX = e.clientX - lastMouseX;
                const deltaY = e.clientY - lastMouseY;

                // 模拟视角旋转
                this.rotateView(deltaX, deltaY);

                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
            }
        });

        canvas.addEventListener('mouseup', () => {
            isMouseDown = false;
            canvas.style.cursor = 'default';
        });

        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.zoomView(e.deltaY);
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
    }

    // 更新光标位置显示
    updateCursorPosition(x, y) {
        const cursorElement = document.getElementById('cursorPosition');
        if (cursorElement) {
            // 转换为3D世界坐标（模拟）
            const worldX = ((x - 400) / 50).toFixed(2);
            const worldZ = ((300 - y) / 50).toFixed(2);
            cursorElement.textContent = `X: ${worldX}, Y: 0.00, Z: ${worldZ}`;
        }
    }

    // 旋转视角
    rotateView(deltaX, deltaY) {
        console.log(`旋转视角: ${deltaX}, ${deltaY}`);
        // 实际实现中会更新3D相机
    }

    // 缩放视角
    zoomView(delta) {
        console.log(`缩放视角: ${delta}`);
        // 实际实现中会更新3D相机距离
    }

    // 处理键盘快捷键
    handleKeyPress(e) {
        switch (e.key) {
            case 'Delete':
                this.deleteSelectedObjects();
                break;
            case 'g':
                if (!e.repeat) this.activateTool('move');
                break;
            case 'r':
                if (!e.repeat) this.activateTool('rotate');
                break;
            case 's':
                if (!e.repeat) this.activateTool('scale');
                break;
            case 'Tab':
                e.preventDefault();
                this.toggleEditMode();
                break;
        }
    }

    // 绑定3D建模事件
    bind3DEvents() {
        // 工具栏按钮事件
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tool = e.currentTarget.dataset.tool;
                this.activateTool(tool);
            });
        });

        // 视图控制按钮事件
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.setView(view);
            });
        });

        // 属性面板标签事件
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // 元素库事件
        document.querySelectorAll('.lib-tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const library = e.currentTarget.dataset.library;
                this.switchLibrary(library);
            });
        });

        // 元素项点击事件
        document.querySelectorAll('.element-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                const key = e.currentTarget.dataset.key;
                this.addElement(type, key);
            });
        });

        // 变换属性输入事件
        ['positionX', 'positionY', 'positionZ', 'rotationX', 'rotationY', 'rotationZ', 'scaleX', 'scaleY', 'scaleZ'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    this.updateTransform();
                });
            }
        });
    }

    // 激活工具
    activateTool(toolName) {
        // 更新工具栏状态
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        document.querySelector(`[data-tool="${toolName}"]`)?.classList.add('active');

        // 设置当前工具
        this.editMode = toolName;

        // 更新光标样式
        this.updateCursor(toolName);

        console.log(`激活工具: ${toolName}`);
    }

    // 更新光标样式
    updateCursor(toolName) {
        const canvas = document.getElementById('modeling3DCanvas');
        if (!canvas) return;

        const cursors = {
            select: 'default',
            move: 'move',
            rotate: 'crosshair',
            scale: 'nw-resize',
            extrude: 'copy',
            measure: 'crosshair'
        };

        canvas.style.cursor = cursors[toolName] || 'default';
    }

    // 设置视图
    setView(viewName) {
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        document.querySelector(`[data-view="${viewName}"]`)?.classList.add('active');

        const viewModeElement = document.getElementById('viewportMode');
        if (viewModeElement) {
            const viewNames = {
                perspective: '透视视图',
                top: '俯视图',
                front: '正视图',
                right: '右视图',
                isometric: '等轴测视图'
            };
            viewModeElement.textContent = viewNames[viewName] || '透视视图';
        }

        console.log(`切换到视图: ${viewName}`);
    }

    // 切换属性标签
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });

        document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
        document.getElementById(`${tabName}Tab`)?.classList.add('active');
    }

    // 切换元素库
    switchLibrary(libraryName) {
        document.querySelectorAll('.lib-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.library-panel').forEach(panel => {
            panel.classList.remove('active');
        });

        document.querySelector(`[data-library="${libraryName}"]`)?.classList.add('active');
        document.getElementById(`${libraryName}Library`)?.classList.add('active');
    }

    // 添加元素
    addElement(type, key) {
        console.log(`添加元素: ${type} - ${key}`);

        // 显示参数对话框
        this.showElementParametersDialog(type, key);
    }

    // 显示元素参数对话框
    showElementParametersDialog(type, key) {
        const elementLibrary = {
            primitive: this.primitives,
            architectural: this.architecturalElements,
            furniture: this.furnitureElements
        };

        const element = elementLibrary[type][key];
        if (!element) return;

        const dialog = document.createElement('div');
        dialog.className = 'element-dialog-overlay';
        dialog.innerHTML = `
            <div class="element-dialog">
                <div class="dialog-header">
                    <h3>创建 ${element.name}</h3>
                    <button class="close-btn" onclick="this.closest('.element-dialog-overlay').remove()">&times;</button>
                </div>
                <div class="dialog-content">
                    <div class="parameter-form">
                        ${element.params.map(param => `
                            <div class="param-row">
                                <label>${this.getParameterLabel(param)}:</label>
                                <input type="number" id="param_${param}" value="${this.getDefaultValue(param)}" step="0.01" min="0.01">
                                <span class="param-unit">m</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn-secondary" onclick="this.closest('.element-dialog-overlay').remove()">取消</button>
                    <button class="btn-primary" onclick="createElement('${type}', '${key}')">创建</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);
        setTimeout(() => dialog.classList.add('show'), 10);
    }

    // 获取参数标签
    getParameterLabel(param) {
        const labels = {
            width: '宽度',
            height: '高度',
            depth: '深度',
            length: '长度',
            radius: '半径',
            segments: '分段数',
            thickness: '厚度',
            steps: '台阶数',
            riserHeight: '踏步高度',
            tube: '管径',
            shelves: '层数'
        };
        return labels[param] || param;
    }

    // 获取默认值
    getDefaultValue(param) {
        const defaults = {
            width: 2,
            height: 2,
            depth: 2,
            length: 2,
            radius: 1,
            segments: 32,
            thickness: 0.2,
            steps: 10,
            riserHeight: 0.18,
            tube: 0.2,
            shelves: 3
        };
        return defaults[param] || 1;
    }

    // 更新变换
    updateTransform() {
        if (!this.activeGeometry) return;

        const position = {
            x: parseFloat(document.getElementById('positionX').value) || 0,
            y: parseFloat(document.getElementById('positionY').value) || 0,
            z: parseFloat(document.getElementById('positionZ').value) || 0
        };

        const rotation = {
            x: parseFloat(document.getElementById('rotationX').value) || 0,
            y: parseFloat(document.getElementById('rotationY').value) || 0,
            z: parseFloat(document.getElementById('rotationZ').value) || 0
        };

        const scale = {
            x: parseFloat(document.getElementById('scaleX').value) || 1,
            y: parseFloat(document.getElementById('scaleY').value) || 1,
            z: parseFloat(document.getElementById('scaleZ').value) || 1
        };

        // 应用变换到选中对象
        console.log('更新变换:', { position, rotation, scale });
    }

    // 删除选中对象
    deleteSelectedObjects() {
        console.log('删除选中对象');
    }

    // 切换编辑模式
    toggleEditMode() {
        const modes = ['object', 'face', 'edge', 'vertex'];
        const currentIndex = modes.indexOf(this.selectionMode);
        const nextIndex = (currentIndex + 1) % modes.length;
        this.selectionMode = modes[nextIndex];

        console.log(`切换到选择模式: ${this.selectionMode}`);
    }
}

// 模拟的Three.js场景类
class MockThreeJSScene {
    constructor() {
        this.objects = [];
        this.materials = [];
        this.lights = [];
    }

    add(object) {
        this.objects.push(object);
    }

    remove(object) {
        const index = this.objects.indexOf(object);
        if (index > -1) {
            this.objects.splice(index, 1);
        }
    }
}

// 选择工具类
class SelectionTool {
    constructor() {
        this.selectedObjects = [];
    }

    select(object) {
        this.selectedObjects = [object];
    }

    addToSelection(object) {
        if (!this.selectedObjects.includes(object)) {
            this.selectedObjects.push(object);
        }
    }

    clearSelection() {
        this.selectedObjects = [];
    }
}

// 变换工具类
class TransformationTool {
    constructor() {
        this.mode = 'translate'; // 'translate', 'rotate', 'scale'
    }

    setMode(mode) {
        this.mode = mode;
    }

    transform(objects, delta) {
        console.log(`变换对象: ${this.mode}`, objects, delta);
    }
}

// 拉伸工具类
class ExtrusionTool {
    constructor() {
        this.depth = 1.0;
    }

    extrude(faces, depth) {
        console.log('拉伸面:', faces, depth);
    }
}

// 布尔运算工具类
class BooleanTool {
    constructor() {
        this.operation = 'union'; // 'union', 'difference', 'intersection'
    }

    performOperation(objectA, objectB, operation) {
        console.log('布尔运算:', objectA, objectB, operation);
    }
}

// 细分工具类
class SubdivisionTool {
    constructor() {
        this.level = 1;
    }

    subdivide(object, level) {
        console.log('细分对象:', object, level);
    }
}

// 测量工具类
class MeasurementTool {
    constructor() {
        this.measurements = [];
    }

    measureDistance(pointA, pointB) {
        const distance = Math.sqrt(
            Math.pow(pointB.x - pointA.x, 2) +
            Math.pow(pointB.y - pointA.y, 2) +
            Math.pow(pointB.z - pointA.z, 2)
        );

        this.measurements.push({
            type: 'distance',
            points: [pointA, pointB],
            value: distance
        });

        return distance;
    }

    measureAngle(pointA, pointB, pointC) {
        // 计算角度逻辑
        console.log('测量角度:', pointA, pointB, pointC);
    }
}

// 全局函数
window.createElement = function(type, key) {
    const dialog = document.querySelector('.element-dialog-overlay');
    const element = threeDModelingModule.getElementDefinition(type, key);

    // 收集参数
    const params = {};
    element.params.forEach(param => {
        const input = document.getElementById(`param_${param}`);
        if (input) {
            params[param] = parseFloat(input.value);
        }
    });

    console.log(`创建元素: ${type} - ${key}`, params);

    // 关闭对话框
    dialog.remove();
};

window.resetTransform = function() {
    ['positionX', 'positionY', 'positionZ'].forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = 0;
    });

    ['rotationX', 'rotationY', 'rotationZ'].forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = 0;
    });

    ['scaleX', 'scaleY', 'scaleZ'].forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = 1;
    });

    threeDModelingModule.updateTransform();
};

window.applyTransform = function() {
    console.log('应用变换到对象');
    threeDModelingModule.updateTransform();
};

window.addModifier = function() {
    const select = document.getElementById('modifierType');
    const modifierType = select.value;

    if (modifierType) {
        console.log(`添加修改器: ${modifierType}`);
        select.value = '';
    }
};

// 全局3D建模模块实例
window.threeDModelingModule = new ThreeDModelingModule();