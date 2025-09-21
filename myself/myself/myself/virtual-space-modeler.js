// 虚拟空间建模助手核心功能

class VirtualSpaceModeler {
    constructor() {
        this.scene = null;
        this.currentModel = null;
        this.viewAngle = 0;
        this.zoomLevel = 1;

        // 建筑模板数据
        this.buildingTemplates = {
            residential: {
                ceiling: 3.0,
                wallThickness: 0.2,
                features: ['living', 'kitchen', 'bedroom', 'bathroom']
            },
            office: {
                ceiling: 3.5,
                wallThickness: 0.15,
                features: ['workspace', 'meeting', 'reception', 'storage']
            },
            retail: {
                ceiling: 4.0,
                wallThickness: 0.2,
                features: ['display', 'checkout', 'storage', 'customer']
            },
            hospitality: {
                ceiling: 3.8,
                wallThickness: 0.25,
                features: ['lobby', 'rooms', 'dining', 'service']
            },
            cultural: {
                ceiling: 6.0,
                wallThickness: 0.3,
                features: ['exhibition', 'entrance', 'education', 'storage']
            },
            industrial: {
                ceiling: 8.0,
                wallThickness: 0.4,
                features: ['production', 'storage', 'office', 'utilities']
            }
        };

        // 空间功能模板
        this.spaceTemplates = {
            entrance: { area: 15, position: 'front', lighting: 'bright' },
            meeting: { area: 25, position: 'center', lighting: 'focused' },
            work: { area: 12, position: 'middle', lighting: 'task' },
            rest: { area: 20, position: 'quiet', lighting: 'ambient' },
            storage: { area: 8, position: 'back', lighting: 'utility' },
            display: { area: 30, position: 'prominent', lighting: 'accent' }
        };
    }

    // 生成3D模型
    generateSpaceModel(length, width, height, buildingType, functions, constraints) {
        const template = this.buildingTemplates[buildingType];

        // 生成基础空间结构
        const structure = this.createBasicStructure(length, width, height, template);

        // 添加功能区域
        const functionAreas = this.layoutFunctionAreas(length, width, functions);

        // 添加建筑元素
        const elements = this.addBuildingElements(structure, constraints);

        // 计算空间数据
        const spaceData = this.calculateSpaceMetrics(length, width, height, functionAreas);

        return {
            structure: structure,
            functions: functionAreas,
            elements: elements,
            metrics: spaceData,
            renderData: this.generateRenderData(structure, elements)
        };
    }

    // 创建基础结构
    createBasicStructure(length, width, height, template) {
        return {
            dimensions: { length, width, height },
            walls: this.generateWalls(length, width, height, template.wallThickness),
            floor: { area: length * width, material: 'concrete' },
            ceiling: { height: height, material: 'gypsum' },
            volume: length * width * height
        };
    }

    // 生成墙体
    generateWalls(length, width, height, thickness) {
        return [
            { id: 'north', length: width, height: height, thickness: thickness, position: [0, 0, length] },
            { id: 'south', length: width, height: height, thickness: thickness, position: [0, 0, 0] },
            { id: 'east', length: length, height: height, thickness: thickness, position: [width, 0, 0] },
            { id: 'west', length: length, height: height, thickness: thickness, position: [0, 0, 0] }
        ];
    }

    // 布局功能区域
    layoutFunctionAreas(length, width, functions) {
        const areas = [];
        const totalArea = length * width;
        let usedArea = 0;

        functions.forEach((func, index) => {
            const template = this.spaceTemplates[func];
            if (template && usedArea < totalArea * 0.8) {
                const areaSize = Math.min(template.area, (totalArea - usedArea) * 0.3);
                areas.push({
                    function: func,
                    area: areaSize,
                    position: this.calculateAreaPosition(index, length, width),
                    lighting: template.lighting
                });
                usedArea += areaSize;
            }
        });

        return areas;
    }

    // 计算区域位置
    calculateAreaPosition(index, length, width) {
        const cols = Math.ceil(Math.sqrt(index + 1));
        const rows = Math.ceil((index + 1) / cols);

        return {
            x: (index % cols) * (width / cols),
            y: Math.floor(index / cols) * (length / rows),
            width: width / cols,
            height: length / rows
        };
    }

    // 添加建筑元素
    addBuildingElements(structure, constraints) {
        const elements = [];

        // 添加门
        for (let i = 0; i < constraints.doorCount; i++) {
            elements.push({
                type: 'door',
                width: 0.9,
                height: 2.1,
                position: this.calculateDoorPosition(i, structure),
                material: 'wood'
            });
        }

        // 添加窗户
        for (let i = 0; i < constraints.windowCount; i++) {
            elements.push({
                type: 'window',
                width: 1.2,
                height: 1.4,
                position: this.calculateWindowPosition(i, structure),
                material: 'glass'
            });
        }

        // 添加楼梯（如果需要）
        if (constraints.needStairs) {
            elements.push({
                type: 'stairs',
                width: 1.2,
                length: 3.0,
                position: { x: structure.dimensions.width * 0.1, y: structure.dimensions.length * 0.1 },
                steps: Math.ceil(structure.dimensions.height / 0.18)
            });
        }

        return elements;
    }

    // 计算门的位置
    calculateDoorPosition(index, structure) {
        const walls = ['south', 'east', 'north', 'west'];
        const wall = walls[index % walls.length];

        switch (wall) {
            case 'south':
                return { wall: 'south', x: structure.dimensions.width / 2, y: 0 };
            case 'east':
                return { wall: 'east', x: structure.dimensions.width, y: structure.dimensions.length / 2 };
            case 'north':
                return { wall: 'north', x: structure.dimensions.width / 2, y: structure.dimensions.length };
            case 'west':
                return { wall: 'west', x: 0, y: structure.dimensions.length / 2 };
        }
    }

    // 计算窗户位置
    calculateWindowPosition(index, structure) {
        const wallIndex = Math.floor(index / 2);
        const positionOnWall = (index % 2) * 0.6 + 0.2;
        const walls = ['south', 'east', 'north', 'west'];
        const wall = walls[wallIndex % walls.length];

        switch (wall) {
            case 'south':
            case 'north':
                return {
                    wall: wall,
                    x: structure.dimensions.width * positionOnWall,
                    y: wall === 'south' ? 0 : structure.dimensions.length,
                    z: 1.0
                };
            case 'east':
            case 'west':
                return {
                    wall: wall,
                    x: wall === 'east' ? structure.dimensions.width : 0,
                    y: structure.dimensions.length * positionOnWall,
                    z: 1.0
                };
        }
    }

    // 计算空间指标
    calculateSpaceMetrics(length, width, height, functionAreas) {
        const totalArea = length * width;
        const volume = totalArea * height;
        const perimeterLength = 2 * (length + width);

        return {
            totalArea: totalArea.toFixed(2),
            volume: volume.toFixed(2),
            perimeter: perimeterLength.toFixed(2),
            functionalAreas: functionAreas.length,
            efficiency: ((functionAreas.reduce((sum, area) => sum + area.area, 0) / totalArea) * 100).toFixed(1)
        };
    }

    // 生成渲染数据
    generateRenderData(structure, elements) {
        return {
            meshes: this.generateMeshData(structure, elements),
            materials: this.generateMaterialData(),
            lighting: this.generateLightingData(structure),
            camera: this.generateCameraData(structure)
        };
    }

    // 生成网格数据
    generateMeshData(structure, elements) {
        const meshes = [];

        // 地面网格
        meshes.push({
            type: 'floor',
            geometry: 'plane',
            dimensions: [structure.dimensions.width, structure.dimensions.length],
            position: [0, 0, 0],
            material: 'floor_material'
        });

        // 天花板网格
        meshes.push({
            type: 'ceiling',
            geometry: 'plane',
            dimensions: [structure.dimensions.width, structure.dimensions.length],
            position: [0, structure.dimensions.height, 0],
            material: 'ceiling_material'
        });

        // 墙体网格
        structure.walls.forEach(wall => {
            meshes.push({
                type: 'wall',
                geometry: 'box',
                dimensions: [wall.thickness, wall.height, wall.length],
                position: wall.position,
                material: 'wall_material'
            });
        });

        return meshes;
    }

    // 生成材质数据
    generateMaterialData() {
        return {
            floor_material: { color: '#E8E8E8', roughness: 0.8, metallic: 0.0 },
            wall_material: { color: '#F5F5F5', roughness: 0.9, metallic: 0.0 },
            ceiling_material: { color: '#FFFFFF', roughness: 0.95, metallic: 0.0 },
            door_material: { color: '#8B4513', roughness: 0.7, metallic: 0.0 },
            window_material: { color: '#87CEEB', roughness: 0.1, metallic: 0.0, transparent: true }
        };
    }

    // 生成光照数据
    generateLightingData(structure) {
        return {
            ambient: { intensity: 0.3, color: '#FFFFFF' },
            directional: {
                intensity: 0.8,
                color: '#FFFFFF',
                position: [structure.dimensions.width/2, structure.dimensions.height * 2, structure.dimensions.length/2]
            },
            point: [
                {
                    intensity: 0.5,
                    color: '#FFFF99',
                    position: [structure.dimensions.width/2, structure.dimensions.height - 0.5, structure.dimensions.length/2]
                }
            ]
        };
    }

    // 生成相机数据
    generateCameraData(structure) {
        return {
            position: [
                structure.dimensions.width * 1.5,
                structure.dimensions.height * 1.2,
                structure.dimensions.length * 1.5
            ],
            target: [
                structure.dimensions.width / 2,
                structure.dimensions.height / 2,
                structure.dimensions.length / 2
            ],
            fov: 60
        };
    }
}

// 全局实例
const spaceModeler = new VirtualSpaceModeler();

// 生成模型主函数
function generateModel() {
    const length = parseFloat(document.getElementById('modelLength').value);
    const width = parseFloat(document.getElementById('modelWidth').value);
    const height = parseFloat(document.getElementById('modelHeight').value);
    const buildingType = document.getElementById('buildingType').value;
    const doorCount = parseInt(document.getElementById('doorCount').value);
    const windowCount = parseInt(document.getElementById('windowCount').value);
    const needStairs = document.getElementById('needStairs').checked;
    const needElevator = document.getElementById('needElevator').checked;
    const accessibleDesign = document.getElementById('accessibleDesign').checked;
    const renderQuality = document.getElementById('renderQuality').value;

    // 获取选中的功能
    const selectedFunctions = Array.from(document.querySelectorAll('.function-grid input:checked'))
        .map(cb => cb.value);

    const constraints = {
        doorCount,
        windowCount,
        needStairs,
        needElevator,
        accessibleDesign
    };

    // 生成模型
    const model = spaceModeler.generateSpaceModel(length, width, height, buildingType, selectedFunctions, constraints);

    // 保存当前模型
    spaceModeler.currentModel = model;

    // 显示结果
    displayModelResults(model, renderQuality);
}

// 显示模型结果
function displayModelResults(model, quality) {
    const resultsContainer = document.getElementById('modelResults');

    resultsContainer.innerHTML = `
        <div class="model-viewer">
            <div class="viewport-3d">
                <div class="render-canvas" id="renderCanvas">
                    <div class="model-placeholder">
                        <div class="wireframe-preview">
                            <div class="wireframe-room" style="
                                width: ${Math.min(200, model.structure.dimensions.width * 20)}px;
                                height: ${Math.min(150, model.structure.dimensions.length * 15)}px;
                                border: 2px solid #667eea;
                                position: relative;
                                margin: 20px auto;
                            ">
                                ${model.functions.map(func => `
                                    <div class="function-area" style="
                                        position: absolute;
                                        left: ${func.position.x * 20}px;
                                        top: ${func.position.y * 15}px;
                                        width: ${func.position.width * 20}px;
                                        height: ${func.position.height * 15}px;
                                        background: rgba(102, 126, 234, 0.2);
                                        border: 1px solid #667eea;
                                        font-size: 10px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                    ">
                                        ${func.function}
                                    </div>
                                `).join('')}
                            </div>
                            <p>3D WebGL渲染器加载中...</p>
                            <small>质量设置: ${quality === 'draft' ? '草图' : quality === 'standard' ? '标准' : quality === 'high' ? '高质量' : '超高质量'}</small>
                        </div>
                    </div>
                </div>

                <div class="viewer-controls">
                    <button class="control-btn" onclick="rotateView('left')">↺ 左转</button>
                    <button class="control-btn" onclick="zoomView('in')">🔍+ 放大</button>
                    <button class="control-btn" onclick="resetView()">⌂ 复位</button>
                    <button class="control-btn" onclick="zoomView('out')">🔍- 缩小</button>
                    <button class="control-btn" onclick="rotateView('right')">↻ 右转</button>
                </div>
            </div>

            <div class="model-info">
                <h4>模型信息</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">总面积</span>
                        <span class="info-value">${model.metrics.totalArea} m²</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">空间体积</span>
                        <span class="info-value">${model.metrics.volume} m³</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">功能区域</span>
                        <span class="info-value">${model.metrics.functionalAreas} 个</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">空间效率</span>
                        <span class="info-value">${model.metrics.efficiency}%</span>
                    </div>
                </div>
            </div>

            <div class="function-breakdown">
                <h4>功能分区</h4>
                <div class="function-list">
                    ${model.functions.map(func => `
                        <div class="function-item">
                            <span class="function-name">${func.function}</span>
                            <span class="function-area">${func.area.toFixed(1)}m²</span>
                            <span class="function-lighting">${func.lighting}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="action-buttons">
                <button onclick="exportModel()">导出模型</button>
                <button onclick="generateFloorPlan()">生成平面图</button>
                <button onclick="optimizeLayout()">布局优化</button>
                <button onclick="startVRMode()">VR预览</button>
            </div>
        </div>
    `;
}

// 视图控制函数
function rotateView(direction) {
    spaceModeler.viewAngle += direction === 'left' ? -30 : 30;
    updateViewTransform();
}

function zoomView(direction) {
    spaceModeler.zoomLevel *= direction === 'in' ? 1.2 : 0.8;
    spaceModeler.zoomLevel = Math.max(0.5, Math.min(3.0, spaceModeler.zoomLevel));
    updateViewTransform();
}

function resetView() {
    spaceModeler.viewAngle = 0;
    spaceModeler.zoomLevel = 1;
    updateViewTransform();
}

function updateViewTransform() {
    const canvas = document.querySelector('.wireframe-room');
    if (canvas) {
        canvas.style.transform = `rotate(${spaceModeler.viewAngle}deg) scale(${spaceModeler.zoomLevel})`;
    }
}

// 建模工具函数
function addPrimitive(type) {
    alert(`添加${type}功能开发中...\n将支持拖拽添加几何体`);
}

function addElement(type) {
    alert(`添加${type}功能开发中...\n将支持智能放置建筑元素`);
}

function addFurniture(type) {
    alert(`添加${type}功能开发中...\n将提供丰富的家具库`);
}

function editOperation(operation) {
    alert(`${operation}操作开发中...\n将支持高级建模操作`);
}

// 导出和优化功能
function exportModel() {
    if (spaceModeler.currentModel) {
        modelExportModule.showExportDialog(spaceModeler.currentModel);
    } else {
        alert('请先生成3D模型');
    }
}

function generateFloorPlan() {
    if (spaceModeler.currentModel) {
        floorPlanGenerator.showFloorPlanDialog(spaceModeler.currentModel);
    } else {
        alert('请先生成3D模型');
    }
}

function optimizeLayout() {
    if (spaceModeler.currentModel) {
        layoutOptimizer.showOptimizationDialog(spaceModeler.currentModel);
    } else {
        alert('请先生成3D模型');
    }
}

function startVRMode() {
    if (spaceModeler.currentModel) {
        vrPreviewModule.showVRDialog(spaceModeler.currentModel);
    } else {
        alert('请先生成3D模型');
    }
}

// 集成所有模块
let threeDModelingModule, realtimeRenderingModule, interactiveDesignModule, modelGeneratorModule;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('虚拟空间建模助手已加载');

    // 初始化所有模块
    initializeModules();
});

// 初始化所有功能模块
function initializeModules() {
    try {
        // 初始化3D建模模块
        if (typeof ThreeDModelingModule !== 'undefined') {
            threeDModelingModule = new ThreeDModelingModule();
            console.log('3D建模模块已加载');
        }

        // 初始化实时渲染模块
        if (typeof RealtimeRenderingModule !== 'undefined') {
            realtimeRenderingModule = new RealtimeRenderingModule();
            console.log('实时渲染模块已加载');
        }

        // 初始化交互设计模块
        if (typeof InteractiveDesignModule !== 'undefined') {
            interactiveDesignModule = new InteractiveDesignModule();
            console.log('交互设计模块已加载');
        }

        // 初始化模型生成器模块
        if (typeof ModelGeneratorModule !== 'undefined') {
            modelGeneratorModule = new ModelGeneratorModule();
            console.log('模型生成器模块已加载');
        }

        // 设置模块之间的协作
        setupModuleIntegration();

    } catch (error) {
        console.error('模块初始化失败:', error);
    }
}

// 设置模块间的集成和协作
function setupModuleIntegration() {
    // 将渲染模块与3D建模模块连接
    if (threeDModelingModule && realtimeRenderingModule) {
        threeDModelingModule.setRenderingModule(realtimeRenderingModule);
        realtimeRenderingModule.setModelingModule(threeDModelingModule);
    }

    // 将交互模块与所有其他模块连接
    if (interactiveDesignModule) {
        if (threeDModelingModule) {
            interactiveDesignModule.setModelingModule(threeDModelingModule);
        }
        if (realtimeRenderingModule) {
            interactiveDesignModule.setRenderingModule(realtimeRenderingModule);
        }
        if (modelGeneratorModule) {
            interactiveDesignModule.setGeneratorModule(modelGeneratorModule);
        }
    }

    // 将模型生成器与其他模块连接
    if (modelGeneratorModule) {
        if (threeDModelingModule) {
            modelGeneratorModule.setModelingModule(threeDModelingModule);
        }
        if (realtimeRenderingModule) {
            modelGeneratorModule.setRenderingModule(realtimeRenderingModule);
        }
    }
}

// 扩展generateModel函数以使用新模块
function generateModelWithModules() {
    const length = parseFloat(document.getElementById('modelLength').value);
    const width = parseFloat(document.getElementById('modelWidth').value);
    const height = parseFloat(document.getElementById('modelHeight').value);
    const buildingType = document.getElementById('buildingType').value;
    const doorCount = parseInt(document.getElementById('doorCount').value);
    const windowCount = parseInt(document.getElementById('windowCount').value);
    const needStairs = document.getElementById('needStairs').checked;
    const needElevator = document.getElementById('needElevator').checked;
    const accessibleDesign = document.getElementById('accessibleDesign').checked;
    const renderQuality = document.getElementById('renderQuality').value;

    // 获取选中的功能
    const selectedFunctions = Array.from(document.querySelectorAll('.function-grid input:checked'))
        .map(cb => cb.value);

    const constraints = {
        doorCount,
        windowCount,
        needStairs,
        needElevator,
        accessibleDesign
    };

    // 使用模型生成器模块生成模型
    if (modelGeneratorModule) {
        const generationParams = {
            dimensions: { length, width, height },
            buildingType,
            functions: selectedFunctions,
            constraints,
            quality: renderQuality
        };

        modelGeneratorModule.generateModel(generationParams).then(model => {
            // 保存当前模型
            spaceModeler.currentModel = model;

            // 使用实时渲染模块渲染
            if (realtimeRenderingModule) {
                realtimeRenderingModule.renderModel(model, renderQuality);
            }

            // 显示结果
            displayModelResults(model, renderQuality);

            // 启用交互功能
            if (interactiveDesignModule) {
                interactiveDesignModule.enableInteraction(model);
            }
        });
    } else {
        // 回退到原始方法
        generateModel();
    }
}

// 扩展建模工具函数以使用3D建模模块
function addPrimitiveWithModule(type) {
    if (threeDModelingModule) {
        threeDModelingModule.addPrimitive(type);
    } else {
        addPrimitive(type);
    }
}

function addElementWithModule(type) {
    if (threeDModelingModule) {
        threeDModelingModule.addBuildingElement(type);
    } else {
        addElement(type);
    }
}

function addFurnitureWithModule(type) {
    if (threeDModelingModule) {
        threeDModelingModule.addFurniture(type);
    } else {
        addFurniture(type);
    }
}

function editOperationWithModule(operation) {
    if (threeDModelingModule) {
        threeDModelingModule.performEditOperation(operation);
    } else {
        editOperation(operation);
    }
}

// 添加模块状态检查函数
function checkModuleStatus() {
    const status = {
        modeling: threeDModelingModule ? 'loaded' : 'not loaded',
        rendering: realtimeRenderingModule ? 'loaded' : 'not loaded',
        interaction: interactiveDesignModule ? 'loaded' : 'not loaded',
        generator: modelGeneratorModule ? 'loaded' : 'not loaded'
    };

    console.log('模块状态:', status);
    return status;
}

// 添加模块性能监控
function getModulePerformance() {
    const performance = {};

    if (realtimeRenderingModule) {
        performance.rendering = realtimeRenderingModule.getPerformanceMetrics();
    }

    if (interactiveDesignModule) {
        performance.interaction = interactiveDesignModule.getPerformanceMetrics();
    }

    return performance;
}