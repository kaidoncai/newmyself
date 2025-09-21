// 生成3D模型功能模块

class ModelGeneratorModule {
    constructor() {
        this.generationMethods = {
            parametric: {
                name: '参数化建模',
                description: '通过输入参数自动生成3D模型',
                icon: '🔧',
                complexity: 'low'
            },
            ai_assisted: {
                name: 'AI辅助生成',
                description: '使用人工智能算法生成优化的3D模型',
                icon: '🤖',
                complexity: 'medium'
            },
            procedural: {
                name: '程序化生成',
                description: '基于算法规则自动生成复杂几何体',
                icon: '⚙️',
                complexity: 'high'
            },
            template_based: {
                name: '模板生成',
                description: '基于预设模板快速生成标准模型',
                icon: '📐',
                complexity: 'low'
            }
        };

        this.modelTemplates = {
            room: {
                name: '房间模板',
                params: ['length', 'width', 'height', 'doorCount', 'windowCount'],
                generator: 'generateRoom'
            },
            building: {
                name: '建筑模板',
                params: ['floors', 'width', 'depth', 'floorHeight'],
                generator: 'generateBuilding'
            },
            furniture: {
                name: '家具模板',
                params: ['type', 'width', 'depth', 'height', 'style'],
                generator: 'generateFurniture'
            },
            landscape: {
                name: '景观模板',
                params: ['terrain', 'vegetation', 'water', 'size'],
                generator: 'generateLandscape'
            }
        };

        this.aiModels = {
            spaceOptimizer: {
                name: '空间优化器',
                description: '优化空间布局和功能分区',
                accuracy: 0.92,
                speed: 'fast'
            },
            geometryGenerator: {
                name: '几何生成器',
                description: '生成复杂几何形状和结构',
                accuracy: 0.88,
                speed: 'medium'
            },
            materialPredictor: {
                name: '材质预测器',
                description: '智能推荐适合的材质和纹理',
                accuracy: 0.85,
                speed: 'fast'
            },
            structureAnalyzer: {
                name: '结构分析器',
                description: '分析和优化建筑结构稳定性',
                accuracy: 0.95,
                speed: 'slow'
            }
        };

        this.generationHistory = [];
        this.currentGeneration = null;
        this.isGenerating = false;
    }

    // 显示模型生成界面
    showModelGeneratorInterface(containerElement) {
        const generatorInterface = this.createGeneratorInterface();
        containerElement.appendChild(generatorInterface);

        // 绑定事件
        this.bindGeneratorEvents();

        return generatorInterface;
    }

    // 创建模型生成器界面
    createGeneratorInterface() {
        const interface = document.createElement('div');
        interface.className = 'model-generator-interface';
        interface.innerHTML = `
            <div class="generator-layout">
                <!-- 生成方法选择 -->
                <div class="generation-methods">
                    <h4>生成方法</h4>
                    <div class="methods-grid">
                        ${Object.entries(this.generationMethods).map(([key, method]) => `
                            <div class="method-card" data-method="${key}">
                                <div class="method-icon">${method.icon}</div>
                                <div class="method-name">${method.name}</div>
                                <div class="method-description">${method.description}</div>
                                <div class="method-complexity complexity-${method.complexity}">
                                    ${this.getComplexityText(method.complexity)}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 参数设置面板 -->
                <div class="parameter-panel">
                    <div class="panel-header">
                        <h4>生成参数</h4>
                        <div class="preset-controls">
                            <select id="parameterPreset">
                                <option value="">选择预设</option>
                                <option value="small_room">小房间</option>
                                <option value="large_room">大房间</option>
                                <option value="office">办公室</option>
                                <option value="apartment">公寓</option>
                                <option value="warehouse">仓库</option>
                            </select>
                            <button class="load-preset-btn" onclick="loadPreset()">加载预设</button>
                        </div>
                    </div>

                    <div class="parameter-sections">
                        <!-- 基础参数 -->
                        <div class="param-section">
                            <h5>基础参数</h5>
                            <div class="param-grid">
                                <div class="param-item">
                                    <label>长度 (米):</label>
                                    <input type="number" id="paramLength" value="10" min="1" max="100" step="0.1">
                                </div>
                                <div class="param-item">
                                    <label>宽度 (米):</label>
                                    <input type="number" id="paramWidth" value="8" min="1" max="100" step="0.1">
                                </div>
                                <div class="param-item">
                                    <label>高度 (米):</label>
                                    <input type="number" id="paramHeight" value="3" min="2" max="20" step="0.1">
                                </div>
                                <div class="param-item">
                                    <label>层数:</label>
                                    <input type="number" id="paramFloors" value="1" min="1" max="50">
                                </div>
                            </div>
                        </div>

                        <!-- 功能参数 -->
                        <div class="param-section">
                            <h5>功能配置</h5>
                            <div class="function-config">
                                <div class="config-group">
                                    <label>房间类型:</label>
                                    <select id="roomType">
                                        <option value="residential">住宅</option>
                                        <option value="office">办公</option>
                                        <option value="commercial">商业</option>
                                        <option value="industrial">工业</option>
                                        <option value="educational">教育</option>
                                        <option value="healthcare">医疗</option>
                                    </select>
                                </div>
                                <div class="config-group">
                                    <label>门窗配置:</label>
                                    <div class="door-window-config">
                                        <div class="config-item">
                                            <span>门数量:</span>
                                            <input type="number" id="doorCount" value="2" min="1" max="10">
                                        </div>
                                        <div class="config-item">
                                            <span>窗户数量:</span>
                                            <input type="number" id="windowCount" value="4" min="0" max="20">
                                        </div>
                                    </div>
                                </div>
                                <div class="config-group">
                                    <label>功能区域:</label>
                                    <div class="functional-areas">
                                        <label><input type="checkbox" value="entrance"> 入口区</label>
                                        <label><input type="checkbox" value="living"> 生活区</label>
                                        <label><input type="checkbox" value="work"> 工作区</label>
                                        <label><input type="checkbox" value="storage"> 储藏区</label>
                                        <label><input type="checkbox" value="service"> 服务区</label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- AI配置 -->
                        <div class="param-section">
                            <h5>AI生成配置</h5>
                            <div class="ai-config">
                                <div class="ai-models-selection">
                                    <label>选择AI模型:</label>
                                    <div class="ai-models-grid">
                                        ${Object.entries(this.aiModels).map(([key, model]) => `
                                            <label class="ai-model-option">
                                                <input type="checkbox" value="${key}" checked>
                                                <div class="model-info">
                                                    <span class="model-name">${model.name}</span>
                                                    <span class="model-accuracy">准确率: ${(model.accuracy * 100).toFixed(0)}%</span>
                                                    <span class="model-speed speed-${model.speed}">${this.getSpeedText(model.speed)}</span>
                                                </div>
                                            </label>
                                        `).join('')}
                                    </div>
                                </div>

                                <div class="generation-settings">
                                    <div class="setting-item">
                                        <label>生成质量:</label>
                                        <select id="generationQuality">
                                            <option value="draft">草图 (快速)</option>
                                            <option value="standard" selected>标准 (平衡)</option>
                                            <option value="high">高质量 (慢速)</option>
                                            <option value="ultra">超高质量 (极慢)</option>
                                        </select>
                                    </div>
                                    <div class="setting-item">
                                        <label>变体数量:</label>
                                        <input type="number" id="variantCount" value="3" min="1" max="10">
                                    </div>
                                    <div class="setting-item">
                                        <label>随机种子:</label>
                                        <input type="number" id="randomSeed" value="" placeholder="留空随机生成">
                                    </div>
                                </div>

                                <div class="optimization-options">
                                    <h6>优化选项</h6>
                                    <label class="optimization-option">
                                        <input type="checkbox" id="optimizeForSpace" checked>
                                        <span>空间利用率优化</span>
                                    </label>
                                    <label class="optimization-option">
                                        <input type="checkbox" id="optimizeForCirculation" checked>
                                        <span>流线优化</span>
                                    </label>
                                    <label class="optimization-option">
                                        <input type="checkbox" id="optimizeForNaturalLight">
                                        <span>自然采光优化</span>
                                    </label>
                                    <label class="optimization-option">
                                        <input type="checkbox" id="optimizeForAccessibility">
                                        <span>无障碍设计优化</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- 约束条件 -->
                        <div class="param-section">
                            <h5>约束条件</h5>
                            <div class="constraints-config">
                                <div class="constraint-item">
                                    <label>最小房间尺寸 (m²):</label>
                                    <input type="number" id="minRoomSize" value="9" min="4" max="50">
                                </div>
                                <div class="constraint-item">
                                    <label>最大房间尺寸 (m²):</label>
                                    <input type="number" id="maxRoomSize" value="100" min="10" max="500">
                                </div>
                                <div class="constraint-item">
                                    <label>走廊最小宽度 (m):</label>
                                    <input type="number" id="minCorridorWidth" value="1.2" min="0.8" max="3.0" step="0.1">
                                </div>
                                <div class="constraint-item">
                                    <label>层高范围 (m):</label>
                                    <input type="number" id="minCeilingHeight" value="2.4" min="2.0" max="5.0" step="0.1">
                                    <span>至</span>
                                    <input type="number" id="maxCeilingHeight" value="4.0" min="2.5" max="8.0" step="0.1">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="generation-controls">
                        <button class="generate-btn" id="generateModelBtn" onclick="startGeneration()">
                            <span class="btn-icon">🚀</span>
                            <span class="btn-text">生成3D模型</span>
                        </button>
                        <button class="batch-generate-btn" onclick="batchGeneration()">批量生成</button>
                        <button class="save-preset-btn" onclick="saveAsPreset()">保存为预设</button>
                    </div>
                </div>

                <!-- 生成结果面板 -->
                <div class="results-panel">
                    <div class="panel-header">
                        <h4>生成结果</h4>
                        <div class="result-controls">
                            <select id="resultView">
                                <option value="gallery">画廊视图</option>
                                <option value="list">列表视图</option>
                                <option value="comparison">对比视图</option>
                            </select>
                        </div>
                    </div>

                    <div class="generation-progress" id="generationProgress" style="display: none;">
                        <div class="progress-header">
                            <h5>生成进度</h5>
                            <button class="cancel-btn" onclick="cancelGeneration()">取消</button>
                        </div>
                        <div class="progress-stages">
                            <div class="stage" id="stageAnalysis">
                                <span class="stage-icon">📊</span>
                                <span class="stage-name">参数分析</span>
                                <span class="stage-status">等待中</span>
                            </div>
                            <div class="stage" id="stageGeneration">
                                <span class="stage-icon">🏗️</span>
                                <span class="stage-name">模型生成</span>
                                <span class="stage-status">等待中</span>
                            </div>
                            <div class="stage" id="stageOptimization">
                                <span class="stage-icon">⚡</span>
                                <span class="stage-name">优化处理</span>
                                <span class="stage-status">等待中</span>
                            </div>
                            <div class="stage" id="stageFinalization">
                                <span class="stage-icon">✅</span>
                                <span class="stage-name">完成处理</span>
                                <span class="stage-status">等待中</span>
                            </div>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" id="progressFill"></div>
                        </div>
                        <div class="progress-info">
                            <span id="progressText">准备开始...</span>
                            <span id="progressETA">预计时间: --</span>
                        </div>
                    </div>

                    <div class="results-gallery" id="resultsGallery">
                        <div class="no-results">
                            <div class="no-results-icon">🏠</div>
                            <h5>暂无生成结果</h5>
                            <p>设置参数并点击"生成3D模型"开始创建</p>
                        </div>
                    </div>
                </div>

                <!-- 生成历史 -->
                <div class="generation-history">
                    <h4>生成历史</h4>
                    <div class="history-list" id="historyList">
                        <div class="no-history">
                            <p>暂无生成历史</p>
                        </div>
                    </div>
                    <div class="history-controls">
                        <button class="clear-history-btn" onclick="clearHistory()">清空历史</button>
                        <button class="export-history-btn" onclick="exportHistory()">导出历史</button>
                    </div>
                </div>
            </div>
        `;

        return interface;
    }

    // 获取复杂度文本
    getComplexityText(complexity) {
        const texts = {
            low: '简单',
            medium: '中等',
            high: '复杂'
        };
        return texts[complexity] || complexity;
    }

    // 获取速度文本
    getSpeedText(speed) {
        const texts = {
            fast: '快速',
            medium: '中等',
            slow: '较慢'
        };
        return texts[speed] || speed;
    }

    // 绑定生成器事件
    bindGeneratorEvents() {
        // 生成方法选择
        document.querySelectorAll('.method-card').forEach(card => {
            card.addEventListener('click', (e) => {
                document.querySelectorAll('.method-card').forEach(c => c.classList.remove('selected'));
                e.currentTarget.classList.add('selected');

                const method = e.currentTarget.dataset.method;
                this.selectedMethod = method;
                this.updateParameterPanel(method);
            });
        });

        // 参数预设变化
        document.getElementById('parameterPreset')?.addEventListener('change', (e) => {
            const preset = e.target.value;
            if (preset) {
                this.applyPreset(preset);
            }
        });

        // 参数实时更新
        ['paramLength', 'paramWidth', 'paramHeight', 'paramFloors'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    this.updatePreview();
                });
            }
        });

        // 默认选中参数化建模
        document.querySelector('[data-method="parametric"]')?.click();
    }

    // 更新参数面板
    updateParameterPanel(method) {
        const panel = document.querySelector('.parameter-panel');
        if (!panel) return;

        // 根据选择的方法显示/隐藏相关参数
        const aiConfig = panel.querySelector('.ai-config');
        if (aiConfig) {
            aiConfig.style.display = method === 'ai_assisted' ? 'block' : 'none';
        }

        console.log(`选择生成方法: ${this.generationMethods[method].name}`);
    }

    // 应用预设
    applyPreset(presetName) {
        const presets = {
            small_room: {
                length: 4, width: 3, height: 2.7, floors: 1,
                roomType: 'residential', doorCount: 1, windowCount: 2
            },
            large_room: {
                length: 12, width: 8, height: 3.5, floors: 1,
                roomType: 'residential', doorCount: 2, windowCount: 6
            },
            office: {
                length: 15, width: 10, height: 3.2, floors: 1,
                roomType: 'office', doorCount: 3, windowCount: 8
            },
            apartment: {
                length: 10, width: 8, height: 2.8, floors: 1,
                roomType: 'residential', doorCount: 2, windowCount: 4
            },
            warehouse: {
                length: 30, width: 20, height: 6, floors: 1,
                roomType: 'industrial', doorCount: 4, windowCount: 10
            }
        };

        const preset = presets[presetName];
        if (!preset) return;

        // 应用参数
        Object.entries(preset).forEach(([key, value]) => {
            const input = document.getElementById(`param${key.charAt(0).toUpperCase() + key.slice(1)}`);
            if (input) {
                input.value = value;
            } else {
                const select = document.getElementById(key);
                if (select) {
                    select.value = value;
                }
            }
        });

        this.updatePreview();
        console.log(`应用预设: ${presetName}`);
    }

    // 更新预览
    updatePreview() {
        // 实时更新预览逻辑
        console.log('更新模型预览');
    }

    // 开始生成
    startGeneration() {
        if (this.isGenerating) return;

        this.isGenerating = true;
        this.showGenerationProgress();

        // 收集参数
        const params = this.collectParameters();

        // 验证参数
        if (!this.validateParameters(params)) {
            this.isGenerating = false;
            return;
        }

        // 开始生成过程
        this.performGeneration(params);
    }

    // 收集参数
    collectParameters() {
        const params = {
            method: this.selectedMethod || 'parametric',
            basic: {
                length: parseFloat(document.getElementById('paramLength')?.value || 10),
                width: parseFloat(document.getElementById('paramWidth')?.value || 8),
                height: parseFloat(document.getElementById('paramHeight')?.value || 3),
                floors: parseInt(document.getElementById('paramFloors')?.value || 1)
            },
            functional: {
                roomType: document.getElementById('roomType')?.value || 'residential',
                doorCount: parseInt(document.getElementById('doorCount')?.value || 2),
                windowCount: parseInt(document.getElementById('windowCount')?.value || 4),
                areas: Array.from(document.querySelectorAll('.functional-areas input:checked')).map(cb => cb.value)
            },
            ai: {
                models: Array.from(document.querySelectorAll('.ai-models-grid input:checked')).map(cb => cb.value),
                quality: document.getElementById('generationQuality')?.value || 'standard',
                variants: parseInt(document.getElementById('variantCount')?.value || 3),
                seed: document.getElementById('randomSeed')?.value || null,
                optimizations: {
                    space: document.getElementById('optimizeForSpace')?.checked || false,
                    circulation: document.getElementById('optimizeForCirculation')?.checked || false,
                    naturalLight: document.getElementById('optimizeForNaturalLight')?.checked || false,
                    accessibility: document.getElementById('optimizeForAccessibility')?.checked || false
                }
            },
            constraints: {
                minRoomSize: parseFloat(document.getElementById('minRoomSize')?.value || 9),
                maxRoomSize: parseFloat(document.getElementById('maxRoomSize')?.value || 100),
                minCorridorWidth: parseFloat(document.getElementById('minCorridorWidth')?.value || 1.2),
                minCeilingHeight: parseFloat(document.getElementById('minCeilingHeight')?.value || 2.4),
                maxCeilingHeight: parseFloat(document.getElementById('maxCeilingHeight')?.value || 4.0)
            }
        };

        return params;
    }

    // 验证参数
    validateParameters(params) {
        const errors = [];

        // 基础参数验证
        if (params.basic.length <= 0) errors.push('长度必须大于0');
        if (params.basic.width <= 0) errors.push('宽度必须大于0');
        if (params.basic.height <= 0) errors.push('高度必须大于0');

        // 约束验证
        if (params.constraints.minRoomSize >= params.constraints.maxRoomSize) {
            errors.push('最小房间尺寸不能大于等于最大房间尺寸');
        }

        if (errors.length > 0) {
            alert('参数验证失败:\n' + errors.join('\n'));
            return false;
        }

        return true;
    }

    // 显示生成进度
    showGenerationProgress() {
        const progressElement = document.getElementById('generationProgress');
        const galleryElement = document.getElementById('resultsGallery');

        if (progressElement) progressElement.style.display = 'block';
        if (galleryElement) galleryElement.style.display = 'none';

        // 重置进度状态
        document.querySelectorAll('.stage').forEach(stage => {
            stage.querySelector('.stage-status').textContent = '等待中';
            stage.classList.remove('active', 'completed');
        });

        document.getElementById('progressFill').style.width = '0%';
    }

    // 执行生成
    async performGeneration(params) {
        const stages = ['Analysis', 'Generation', 'Optimization', 'Finalization'];
        const stageNames = ['参数分析', '模型生成', '优化处理', '完成处理'];

        try {
            for (let i = 0; i < stages.length; i++) {
                const stageElement = document.getElementById(`stage${stages[i]}`);
                const progressFill = document.getElementById('progressFill');
                const progressText = document.getElementById('progressText');

                // 更新当前阶段状态
                if (stageElement) {
                    stageElement.classList.add('active');
                    stageElement.querySelector('.stage-status').textContent = '进行中';
                }

                if (progressText) {
                    progressText.textContent = `正在${stageNames[i]}...`;
                }

                // 模拟生成过程
                await this.simulateStage(stages[i], params);

                // 更新进度
                const progress = ((i + 1) / stages.length) * 100;
                if (progressFill) {
                    progressFill.style.width = `${progress}%`;
                }

                // 完成当前阶段
                if (stageElement) {
                    stageElement.classList.remove('active');
                    stageElement.classList.add('completed');
                    stageElement.querySelector('.stage-status').textContent = '已完成';
                }
            }

            // 生成完成
            this.onGenerationComplete(params);

        } catch (error) {
            this.onGenerationError(error);
        }
    }

    // 模拟生成阶段
    async simulateStage(stage, params) {
        const durations = {
            Analysis: 1000,
            Generation: 3000,
            Optimization: 2000,
            Finalization: 1000
        };

        const duration = durations[stage] || 1000;

        return new Promise(resolve => {
            setTimeout(() => {
                console.log(`完成阶段: ${stage}`);
                resolve();
            }, duration);
        });
    }

    // 生成完成
    onGenerationComplete(params) {
        this.isGenerating = false;

        // 隐藏进度，显示结果
        const progressElement = document.getElementById('generationProgress');
        const galleryElement = document.getElementById('resultsGallery');

        if (progressElement) progressElement.style.display = 'none';
        if (galleryElement) galleryElement.style.display = 'block';

        // 生成模拟结果
        const results = this.generateMockResults(params);
        this.displayResults(results);

        // 添加到历史
        this.addToHistory(params, results);

        console.log('模型生成完成', results);
    }

    // 生成模拟结果
    generateMockResults(params) {
        const results = [];

        for (let i = 0; i < params.ai.variants; i++) {
            results.push({
                id: Date.now() + i,
                name: `变体 ${i + 1}`,
                score: Math.random() * 0.3 + 0.7, // 0.7-1.0
                dimensions: {
                    length: params.basic.length + (Math.random() - 0.5) * 2,
                    width: params.basic.width + (Math.random() - 0.5) * 2,
                    height: params.basic.height + (Math.random() - 0.5) * 0.5
                },
                features: {
                    rooms: Math.floor(Math.random() * 5) + 3,
                    efficiency: Math.random() * 0.2 + 0.8,
                    circulation: Math.random() * 0.3 + 0.7
                },
                preview: this.generatePreviewImage(),
                timestamp: new Date()
            });
        }

        return results;
    }

    // 生成预览图片（模拟）
    generatePreviewImage() {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 150;
        const ctx = canvas.getContext('2d');

        // 简单的房间预览
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 房间轮廓
        ctx.strokeStyle = '#2C3E50';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 30, 160, 90);

        // 门
        ctx.fillStyle = '#E74C3C';
        ctx.fillRect(90, 120, 20, 10);

        // 窗户
        ctx.fillStyle = '#3498DB';
        ctx.fillRect(25, 50, 15, 20);
        ctx.fillRect(160, 70, 15, 20);

        return canvas.toDataURL();
    }

    // 显示结果
    displayResults(results) {
        const gallery = document.getElementById('resultsGallery');
        if (!gallery) return;

        gallery.innerHTML = `
            <div class="results-header">
                <h5>生成了 ${results.length} 个变体</h5>
                <div class="sort-controls">
                    <select onchange="sortResults(this.value)">
                        <option value="score">按评分排序</option>
                        <option value="efficiency">按效率排序</option>
                        <option value="timestamp">按时间排序</option>
                    </select>
                </div>
            </div>
            <div class="results-grid">
                ${results.map(result => `
                    <div class="result-card" data-result-id="${result.id}">
                        <div class="result-preview">
                            <img src="${result.preview}" alt="${result.name}">
                            <div class="result-overlay">
                                <button class="preview-btn" onclick="previewResult(${result.id})">预览</button>
                                <button class="select-btn" onclick="selectResult(${result.id})">选择</button>
                            </div>
                        </div>
                        <div class="result-info">
                            <h6>${result.name}</h6>
                            <div class="result-score">
                                评分: <span class="score-value">${(result.score * 100).toFixed(0)}</span>
                            </div>
                            <div class="result-stats">
                                <div class="stat">
                                    <span class="stat-label">房间:</span>
                                    <span class="stat-value">${result.features.rooms}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">效率:</span>
                                    <span class="stat-value">${(result.features.efficiency * 100).toFixed(0)}%</span>
                                </div>
                            </div>
                            <div class="result-dimensions">
                                ${result.dimensions.length.toFixed(1)}×${result.dimensions.width.toFixed(1)}×${result.dimensions.height.toFixed(1)}m
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 添加到历史
    addToHistory(params, results) {
        const historyItem = {
            id: Date.now(),
            timestamp: new Date(),
            method: params.method,
            parameters: params,
            results: results,
            resultCount: results.length
        };

        this.generationHistory.unshift(historyItem);

        // 限制历史记录数量
        if (this.generationHistory.length > 50) {
            this.generationHistory = this.generationHistory.slice(0, 50);
        }

        this.updateHistoryDisplay();
    }

    // 更新历史显示
    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        if (this.generationHistory.length === 0) {
            historyList.innerHTML = '<div class="no-history"><p>暂无生成历史</p></div>';
            return;
        }

        historyList.innerHTML = this.generationHistory.map(item => `
            <div class="history-item" data-history-id="${item.id}">
                <div class="history-info">
                    <div class="history-title">
                        ${this.generationMethods[item.method].name} - ${item.resultCount}个变体
                    </div>
                    <div class="history-time">
                        ${item.timestamp.toLocaleString()}
                    </div>
                    <div class="history-params">
                        ${item.parameters.basic.length}×${item.parameters.basic.width}×${item.parameters.basic.height}m
                    </div>
                </div>
                <div class="history-actions">
                    <button onclick="reloadGeneration(${item.id})">重新生成</button>
                    <button onclick="deleteHistoryItem(${item.id})">删除</button>
                </div>
            </div>
        `).join('');
    }

    // 生成错误处理
    onGenerationError(error) {
        this.isGenerating = false;

        // 隐藏进度
        const progressElement = document.getElementById('generationProgress');
        if (progressElement) progressElement.style.display = 'none';

        alert(`生成失败: ${error.message}`);
        console.error('生成错误:', error);
    }
}

// 全局函数
window.loadPreset = function() {
    const preset = document.getElementById('parameterPreset').value;
    if (preset) {
        modelGeneratorModule.applyPreset(preset);
    }
};

window.startGeneration = function() {
    modelGeneratorModule.startGeneration();
};

window.batchGeneration = function() {
    const count = prompt('请输入批量生成数量 (1-10):', '5');
    if (count && !isNaN(count) && count > 0 && count <= 10) {
        alert(`批量生成 ${count} 个模型功能开发中...`);
    }
};

window.saveAsPreset = function() {
    const name = prompt('请输入预设名称:');
    if (name) {
        const params = modelGeneratorModule.collectParameters();
        // 保存预设逻辑
        console.log(`保存预设: ${name}`, params);
        alert(`预设 "${name}" 已保存`);
    }
};

window.cancelGeneration = function() {
    if (modelGeneratorModule.isGenerating) {
        modelGeneratorModule.isGenerating = false;
        document.getElementById('generationProgress').style.display = 'none';
        document.getElementById('resultsGallery').style.display = 'block';
        console.log('用户取消生成');
    }
};

window.sortResults = function(criteria) {
    console.log(`按 ${criteria} 排序结果`);
};

window.previewResult = function(resultId) {
    console.log(`预览结果: ${resultId}`);
    alert('3D预览功能开发中...');
};

window.selectResult = function(resultId) {
    console.log(`选择结果: ${resultId}`);

    // 高亮选中的结果卡片
    document.querySelectorAll('.result-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-result-id="${resultId}"]`)?.classList.add('selected');

    alert('模型已选择，将应用到主场景');
};

window.clearHistory = function() {
    if (confirm('确定要清空所有生成历史吗？')) {
        modelGeneratorModule.generationHistory = [];
        modelGeneratorModule.updateHistoryDisplay();
        console.log('历史记录已清空');
    }
};

window.exportHistory = function() {
    const data = JSON.stringify(modelGeneratorModule.generationHistory, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'generation_history.json';
    link.click();

    URL.revokeObjectURL(url);
    console.log('历史记录已导出');
};

window.reloadGeneration = function(historyId) {
    const historyItem = modelGeneratorModule.generationHistory.find(item => item.id === historyId);
    if (historyItem) {
        // 重新加载参数并生成
        console.log('重新生成:', historyItem);
        alert('重新生成功能开发中...');
    }
};

window.deleteHistoryItem = function(historyId) {
    if (confirm('确定要删除这个历史记录吗？')) {
        modelGeneratorModule.generationHistory = modelGeneratorModule.generationHistory.filter(item => item.id !== historyId);
        modelGeneratorModule.updateHistoryDisplay();
        console.log(`删除历史记录: ${historyId}`);
    }
};

// 全局模型生成器模块实例
window.modelGeneratorModule = new ModelGeneratorModule();