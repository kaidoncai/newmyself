// 模型导出功能模块

class ModelExportModule {
    constructor() {
        this.supportedFormats = {
            obj: { name: 'OBJ', extension: '.obj', description: '通用3D格式，支持大多数3D软件' },
            fbx: { name: 'FBX', extension: '.fbx', description: 'Autodesk格式，支持动画和材质' },
            gltf: { name: 'glTF', extension: '.gltf', description: 'Web标准3D格式，适合在线展示' },
            dae: { name: 'Collada', extension: '.dae', description: '开放标准，支持完整场景数据' },
            ply: { name: 'PLY', extension: '.ply', description: '适合点云和网格数据' },
            stl: { name: 'STL', extension: '.stl', description: '3D打印标准格式' }
        };

        this.exportSettings = {
            includeTextures: true,
            includeMaterials: true,
            includeAnimations: false,
            compress: true,
            scale: 1.0,
            units: 'meters'
        };
    }

    // 显示导出对话框
    showExportDialog(model) {
        const dialog = this.createExportDialog();
        document.body.appendChild(dialog);

        // 绑定事件
        this.bindExportEvents(dialog, model);

        // 显示对话框
        setTimeout(() => dialog.classList.add('show'), 10);
    }

    // 创建导出对话框
    createExportDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'export-dialog-overlay';
        dialog.innerHTML = `
            <div class="export-dialog">
                <div class="dialog-header">
                    <h3>导出3D模型</h3>
                    <button class="close-btn" onclick="this.closest('.export-dialog-overlay').remove()">&times;</button>
                </div>

                <div class="dialog-content">
                    <div class="export-options">
                        <div class="option-group">
                            <h4>导出格式</h4>
                            <div class="format-grid">
                                ${Object.entries(this.supportedFormats).map(([key, format]) => `
                                    <label class="format-option">
                                        <input type="radio" name="exportFormat" value="${key}" ${key === 'obj' ? 'checked' : ''}>
                                        <div class="format-card">
                                            <span class="format-name">${format.name}</span>
                                            <span class="format-desc">${format.description}</span>
                                        </div>
                                    </label>
                                `).join('')}
                            </div>
                        </div>

                        <div class="option-group">
                            <h4>导出设置</h4>
                            <div class="settings-grid">
                                <label class="setting-item">
                                    <input type="checkbox" id="includeTextures" checked>
                                    <span>包含纹理贴图</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="includeMaterials" checked>
                                    <span>包含材质信息</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="compress">
                                    <span>压缩文件</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="includeMetadata" checked>
                                    <span>包含元数据</span>
                                </label>
                            </div>
                        </div>

                        <div class="option-group">
                            <h4>缩放和单位</h4>
                            <div class="scale-settings">
                                <div class="input-row">
                                    <label>缩放比例:</label>
                                    <input type="number" id="scaleValue" value="1.0" min="0.1" max="10" step="0.1">
                                </div>
                                <div class="input-row">
                                    <label>单位:</label>
                                    <select id="unitsSelect">
                                        <option value="meters">米 (m)</option>
                                        <option value="centimeters">厘米 (cm)</option>
                                        <option value="millimeters">毫米 (mm)</option>
                                        <option value="inches">英寸 (in)</option>
                                        <option value="feet">英尺 (ft)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div class="option-group">
                            <h4>文件信息</h4>
                            <div class="file-info">
                                <div class="input-row">
                                    <label>文件名:</label>
                                    <input type="text" id="fileName" value="virtual_space_model" placeholder="输入文件名">
                                </div>
                                <div class="input-row">
                                    <label>作者:</label>
                                    <input type="text" id="authorName" value="蔡启东" placeholder="作者姓名">
                                </div>
                                <div class="input-row">
                                    <label>描述:</label>
                                    <textarea id="modelDescription" placeholder="模型描述信息..."></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dialog-footer">
                    <button class="btn-secondary" onclick="this.closest('.export-dialog-overlay').remove()">取消</button>
                    <button class="btn-primary" id="confirmExport">导出模型</button>
                </div>
            </div>
        `;

        return dialog;
    }

    // 绑定导出事件
    bindExportEvents(dialog, model) {
        const confirmBtn = dialog.querySelector('#confirmExport');
        confirmBtn.addEventListener('click', () => {
            this.performExport(dialog, model);
        });

        // 格式变化时更新描述
        const formatInputs = dialog.querySelectorAll('input[name="exportFormat"]');
        formatInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.updateFormatDescription(e.target.value);
            });
        });
    }

    // 执行导出
    async performExport(dialog, model) {
        const selectedFormat = dialog.querySelector('input[name="exportFormat"]:checked').value;
        const settings = this.gatherExportSettings(dialog);

        // 显示进度
        this.showExportProgress(dialog);

        try {
            // 准备模型数据
            const exportData = this.prepareModelData(model, settings);

            // 根据格式导出
            const result = await this.exportToFormat(exportData, selectedFormat, settings);

            // 下载文件
            this.downloadFile(result, settings.fileName, selectedFormat);

            // 显示成功消息
            this.showExportSuccess(dialog, selectedFormat);

        } catch (error) {
            console.error('导出失败:', error);
            this.showExportError(dialog, error.message);
        }
    }

    // 收集导出设置
    gatherExportSettings(dialog) {
        return {
            includeTextures: dialog.querySelector('#includeTextures').checked,
            includeMaterials: dialog.querySelector('#includeMaterials').checked,
            compress: dialog.querySelector('#compress').checked,
            includeMetadata: dialog.querySelector('#includeMetadata').checked,
            scale: parseFloat(dialog.querySelector('#scaleValue').value),
            units: dialog.querySelector('#unitsSelect').value,
            fileName: dialog.querySelector('#fileName').value || 'virtual_space_model',
            author: dialog.querySelector('#authorName').value || '蔡启东',
            description: dialog.querySelector('#modelDescription').value || ''
        };
    }

    // 准备模型数据
    prepareModelData(model, settings) {
        const exportData = {
            metadata: {
                generator: '蔡启东-虚拟空间建模助手',
                version: '1.0',
                author: settings.author,
            description: settings.description,
                units: settings.units,
                scale: settings.scale,
                timestamp: new Date().toISOString()
            },
            geometry: this.processGeometry(model, settings),
            materials: settings.includeMaterials ? this.processMaterials(model) : null,
            textures: settings.includeTextures ? this.processTextures(model) : null,
            scene: this.processScene(model, settings)
        };

        return exportData;
    }

    // 处理几何体数据
    processGeometry(model, settings) {
        const geometry = {
            vertices: [],
            faces: [],
            normals: [],
            uvs: []
        };

        // 处理房间结构
        if (model.structure) {
            // 地面
            const floor = this.createFloorGeometry(model.structure.dimensions, settings.scale);
            this.mergeGeometry(geometry, floor);

            // 墙体
            model.structure.walls.forEach(wall => {
                const wallGeo = this.createWallGeometry(wall, settings.scale);
                this.mergeGeometry(geometry, wallGeo);
            });

            // 天花板
            const ceiling = this.createCeilingGeometry(model.structure.dimensions, settings.scale);
            this.mergeGeometry(geometry, ceiling);
        }

        // 处理建筑元素
        if (model.elements) {
            model.elements.forEach(element => {
                const elementGeo = this.createElementGeometry(element, settings.scale);
                this.mergeGeometry(geometry, elementGeo);
            });
        }

        return geometry;
    }

    // 创建地面几何体
    createFloorGeometry(dimensions, scale) {
        const w = dimensions.width * scale;
        const l = dimensions.length * scale;

        return {
            vertices: [
                [0, 0, 0], [w, 0, 0], [w, 0, l], [0, 0, l]
            ],
            faces: [[0, 1, 2, 3]],
            normals: [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]],
            uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
        };
    }

    // 创建墙体几何体
    createWallGeometry(wall, scale) {
        const h = wall.height * scale;
        const l = wall.length * scale;
        const t = wall.thickness * scale;

        // 简化的墙体几何（矩形）
        const vertices = [
            [0, 0, 0], [l, 0, 0], [l, h, 0], [0, h, 0],
            [0, 0, t], [l, 0, t], [l, h, t], [0, h, t]
        ];

        const faces = [
            [0, 1, 2, 3], // 前面
            [4, 7, 6, 5], // 后面
            [0, 4, 5, 1], // 底面
            [2, 6, 7, 3], // 顶面
            [0, 3, 7, 4], // 左面
            [1, 5, 6, 2]  // 右面
        ];

        return { vertices, faces, normals: [], uvs: [] };
    }

    // 合并几何体
    mergeGeometry(target, source) {
        const vertexOffset = target.vertices.length;

        target.vertices.push(...source.vertices);
        target.normals.push(...source.normals);
        target.uvs.push(...source.uvs);

        source.faces.forEach(face => {
            const newFace = face.map(index => index + vertexOffset);
            target.faces.push(newFace);
        });
    }

    // 导出到指定格式
    async exportToFormat(data, format, settings) {
        switch (format) {
            case 'obj':
                return this.exportToOBJ(data, settings);
            case 'fbx':
                return this.exportToFBX(data, settings);
            case 'gltf':
                return this.exportToGLTF(data, settings);
            case 'dae':
                return this.exportToDAE(data, settings);
            case 'ply':
                return this.exportToPLY(data, settings);
            case 'stl':
                return this.exportToSTL(data, settings);
            default:
                throw new Error('不支持的导出格式');
        }
    }

    // 导出为OBJ格式
    exportToOBJ(data, settings) {
        let obj = `# 虚拟空间模型\n`;
        obj += `# 生成器: 蔡启东-虚拟空间建模助手\n`;
        obj += `# 日期: ${new Date().toLocaleDateString()}\n\n`;

        // 顶点
        data.geometry.vertices.forEach(vertex => {
            obj += `v ${vertex[0]} ${vertex[1]} ${vertex[2]}\n`;
        });

        obj += '\n';

        // 纹理坐标
        if (data.geometry.uvs.length > 0) {
            data.geometry.uvs.forEach(uv => {
                obj += `vt ${uv[0]} ${uv[1]}\n`;
            });
            obj += '\n';
        }

        // 法线
        if (data.geometry.normals.length > 0) {
            data.geometry.normals.forEach(normal => {
                obj += `vn ${normal[0]} ${normal[1]} ${normal[2]}\n`;
            });
            obj += '\n';
        }

        // 面
        data.geometry.faces.forEach(face => {
            obj += 'f ';
            face.forEach(index => {
                obj += `${index + 1} `;
            });
            obj += '\n';
        });

        return { content: obj, type: 'text/plain' };
    }

    // 导出为glTF格式
    exportToGLTF(data, settings) {
        const gltf = {
            asset: {
                generator: '蔡启东-虚拟空间建模助手',
                version: '2.0'
            },
            scene: 0,
            scenes: [{
                name: 'VirtualSpace',
                nodes: [0]
            }],
            nodes: [{
                name: 'SpaceModel',
                mesh: 0
            }],
            meshes: [{
                name: 'SpaceMesh',
                primitives: [{
                    attributes: {
                        POSITION: 0
                    },
                    indices: 1
                }]
            }],
            accessors: [
                {
                    bufferView: 0,
                    componentType: 5126, // FLOAT
                    count: data.geometry.vertices.length,
                    type: 'VEC3',
                    max: this.calculateBounds(data.geometry.vertices).max,
                    min: this.calculateBounds(data.geometry.vertices).min
                },
                {
                    bufferView: 1,
                    componentType: 5123, // UNSIGNED_SHORT
                    count: data.geometry.faces.flat().length,
                    type: 'SCALAR'
                }
            ],
            bufferViews: [
                {
                    buffer: 0,
                    byteOffset: 0,
                    byteLength: data.geometry.vertices.length * 12 // 3 floats * 4 bytes
                },
                {
                    buffer: 0,
                    byteOffset: data.geometry.vertices.length * 12,
                    byteLength: data.geometry.faces.flat().length * 2 // 1 short * 2 bytes
                }
            ],
            buffers: [{
                byteLength: this.calculateBufferSize(data.geometry)
            }]
        };

        return { content: JSON.stringify(gltf, null, 2), type: 'application/json' };
    }

    // 计算边界
    calculateBounds(vertices) {
        const bounds = {
            min: [Infinity, Infinity, Infinity],
            max: [-Infinity, -Infinity, -Infinity]
        };

        vertices.forEach(vertex => {
            for (let i = 0; i < 3; i++) {
                bounds.min[i] = Math.min(bounds.min[i], vertex[i]);
                bounds.max[i] = Math.max(bounds.max[i], vertex[i]);
            }
        });

        return bounds;
    }

    // 下载文件
    downloadFile(result, fileName, format) {
        const formatInfo = this.supportedFormats[format];
        const fullFileName = `${fileName}${formatInfo.extension}`;

        const blob = new Blob([result.content], { type: result.type });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = fullFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }

    // 显示导出进度
    showExportProgress(dialog) {
        const content = dialog.querySelector('.dialog-content');
        content.innerHTML = `
            <div class="export-progress">
                <div class="progress-spinner"></div>
                <h4>正在导出模型...</h4>
                <p>请稍候，正在处理您的3D模型数据</p>
                <div class="progress-steps">
                    <div class="step active">准备数据</div>
                    <div class="step active">处理几何体</div>
                    <div class="step active">生成文件</div>
                    <div class="step">完成</div>
                </div>
            </div>
        `;
    }

    // 显示导出成功
    showExportSuccess(dialog, format) {
        const formatInfo = this.supportedFormats[format];
        const content = dialog.querySelector('.dialog-content');
        content.innerHTML = `
            <div class="export-success">
                <div class="success-icon">✅</div>
                <h4>导出成功！</h4>
                <p>您的3D模型已成功导出为 ${formatInfo.name} 格式</p>
                <div class="success-info">
                    <p>文件已自动下载到您的设备</p>
                    <p>您可以在3D软件中打开该文件进行进一步编辑</p>
                </div>
            </div>
        `;

        // 5秒后自动关闭对话框
        setTimeout(() => {
            dialog.remove();
        }, 5000);
    }

    // 显示导出错误
    showExportError(dialog, errorMessage) {
        const content = dialog.querySelector('.dialog-content');
        content.innerHTML = `
            <div class="export-error">
                <div class="error-icon">❌</div>
                <h4>导出失败</h4>
                <p>很抱歉，模型导出过程中发生错误</p>
                <div class="error-details">
                    <p><strong>错误信息:</strong> ${errorMessage}</p>
                    <p>请检查您的模型数据或尝试其他导出格式</p>
                </div>
                <button class="btn-primary" onclick="this.closest('.export-dialog-overlay').remove()">关闭</button>
            </div>
        `;
    }
}

// 全局导出模块实例
window.modelExportModule = new ModelExportModule();