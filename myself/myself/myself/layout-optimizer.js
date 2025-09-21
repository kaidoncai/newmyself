// 布局优化功能模块

class LayoutOptimizer {
    constructor() {
        this.optimizationRules = {
            // 流线优化规则
            circulation: {
                minCorridorWidth: 1.2, // 最小走廊宽度
                maxWalkingDistance: 30, // 最大步行距离
                preferredCorridorWidth: 1.8, // 推荐走廊宽度
                emergencyExitDistance: 15 // 紧急出口距离
            },
            // 功能区域规则
            functional: {
                quietZones: ['rest', 'meeting'], // 安静区域
                noisyZones: ['entrance', 'production'], // 嘈杂区域
                privateZones: ['office', 'storage'], // 私密区域
                publicZones: ['lobby', 'display'] // 公共区域
            },
            // 采光通风规则
            environmental: {
                naturalLightPriority: ['work', 'meeting', 'display'],
                ventilationRequired: ['kitchen', 'bathroom', 'storage'],
                noiseIsolation: ['meeting', 'rest', 'work']
            },
            // 安全规则
            safety: {
                fireExitAccess: 30, // 火灾出口可达距离
                emergencyAssembly: 50, // 紧急集合区域大小
                accessibleRoutes: true // 无障碍通道
            }
        };

        this.optimizationWeights = {
            circulation: 0.3,
            functionality: 0.25,
            environment: 0.2,
            safety: 0.15,
            efficiency: 0.1
        };
    }

    // 显示布局优化对话框
    showOptimizationDialog(model) {
        const dialog = this.createOptimizationDialog();
        document.body.appendChild(dialog);

        // 绑定事件
        this.bindOptimizationEvents(dialog, model);

        // 显示对话框
        setTimeout(() => dialog.classList.add('show'), 10);

        // 开始分析当前布局
        this.analyzeCurrentLayout(model);
    }

    // 创建优化对话框
    createOptimizationDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'optimization-dialog-overlay';
        dialog.innerHTML = `
            <div class="optimization-dialog">
                <div class="dialog-header">
                    <h3>AI布局优化</h3>
                    <button class="close-btn" onclick="this.closest('.optimization-dialog-overlay').remove()">&times;</button>
                </div>

                <div class="dialog-content">
                    <div class="optimization-interface">
                        <!-- 优化设置面板 -->
                        <div class="settings-panel">
                            <h4>优化目标</h4>
                            <div class="optimization-goals">
                                <label class="goal-item">
                                    <input type="checkbox" id="optimizeCirculation" checked>
                                    <span>流线优化</span>
                                    <small>优化人员移动路径，减少走动距离</small>
                                </label>
                                <label class="goal-item">
                                    <input type="checkbox" id="optimizeFunctionality" checked>
                                    <span>功能布局</span>
                                    <small>相关功能区域合理邻接</small>
                                </label>
                                <label class="goal-item">
                                    <input type="checkbox" id="optimizeEnvironment" checked>
                                    <span>环境舒适</span>
                                    <small>采光、通风、噪音控制</small>
                                </label>
                                <label class="goal-item">
                                    <input type="checkbox" id="optimizeSafety" checked>
                                    <span>安全性</span>
                                    <small>疏散路径、无障碍通道</small>
                                </label>
                                <label class="goal-item">
                                    <input type="checkbox" id="optimizeEfficiency" checked>
                                    <span>空间效率</span>
                                    <small>最大化有效使用面积</small>
                                </label>
                            </div>

                            <h4>优化权重</h4>
                            <div class="weight-settings">
                                <div class="weight-slider">
                                    <label>流线优化 (<span id="circulationWeight">30</span>%)</label>
                                    <input type="range" id="circulationSlider" min="0" max="50" value="30">
                                </div>
                                <div class="weight-slider">
                                    <label>功能布局 (<span id="functionalityWeight">25</span>%)</label>
                                    <input type="range" id="functionalitySlider" min="0" max="50" value="25">
                                </div>
                                <div class="weight-slider">
                                    <label>环境舒适 (<span id="environmentWeight">20</span>%)</label>
                                    <input type="range" id="environmentSlider" min="0" max="50" value="20">
                                </div>
                                <div class="weight-slider">
                                    <label>安全性 (<span id="safetyWeight">15</span>%)</label>
                                    <input type="range" id="safetySlider" min="0" max="50" value="15">
                                </div>
                                <div class="weight-slider">
                                    <label>空间效率 (<span id="efficiencyWeight">10</span>%)</label>
                                    <input type="range" id="efficiencySlider" min="0" max="50" value="10">
                                </div>
                            </div>

                            <h4>约束条件</h4>
                            <div class="constraints">
                                <label class="constraint-item">
                                    <input type="checkbox" id="keepExistingWalls">
                                    <span>保持现有墙体</span>
                                </label>
                                <label class="constraint-item">
                                    <input type="checkbox" id="keepDoorPositions">
                                    <span>保持门窗位置</span>
                                </label>
                                <label class="constraint-item">
                                    <input type="checkbox" id="accessibleCompliance" checked>
                                    <span>无障碍设计合规</span>
                                </label>
                                <label class="constraint-item">
                                    <input type="checkbox" id="fireCodeCompliance" checked>
                                    <span>消防规范合规</span>
                                </label>
                            </div>

                            <button class="btn-primary" id="startOptimization">开始优化</button>
                        </div>

                        <!-- 分析结果面板 -->
                        <div class="analysis-panel">
                            <h4>当前布局分析</h4>
                            <div id="analysisResults" class="analysis-content">
                                <div class="analysis-loading">
                                    <div class="loading-spinner"></div>
                                    <p>正在分析当前布局...</p>
                                </div>
                            </div>

                            <h4>优化建议</h4>
                            <div id="optimizationSuggestions" class="suggestions-content">
                                <p class="no-suggestions">请先完成布局分析</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dialog-footer">
                    <button class="btn-secondary" onclick="this.closest('.optimization-dialog-overlay').remove()">取消</button>
                    <button class="btn-primary" id="applyOptimization" disabled>应用优化方案</button>
                </div>
            </div>
        `;

        return dialog;
    }

    // 绑定优化事件
    bindOptimizationEvents(dialog, model) {
        const startBtn = dialog.querySelector('#startOptimization');
        const applyBtn = dialog.querySelector('#applyOptimization');

        startBtn.addEventListener('click', () => {
            this.performOptimization(dialog, model);
        });

        applyBtn.addEventListener('click', () => {
            this.applyOptimizedLayout(dialog, model);
        });

        // 权重滑块事件
        this.bindWeightSliders(dialog);
    }

    // 绑定权重滑块
    bindWeightSliders(dialog) {
        const sliders = ['circulation', 'functionality', 'environment', 'safety', 'efficiency'];

        sliders.forEach(type => {
            const slider = dialog.querySelector(`#${type}Slider`);
            const weightSpan = dialog.querySelector(`#${type}Weight`);

            slider.addEventListener('input', (e) => {
                weightSpan.textContent = e.target.value;
                this.updateWeights(dialog);
            });
        });
    }

    // 更新权重
    updateWeights(dialog) {
        this.optimizationWeights = {
            circulation: parseInt(dialog.querySelector('#circulationSlider').value) / 100,
            functionality: parseInt(dialog.querySelector('#functionalitySlider').value) / 100,
            environment: parseInt(dialog.querySelector('#environmentSlider').value) / 100,
            safety: parseInt(dialog.querySelector('#safetySlider').value) / 100,
            efficiency: parseInt(dialog.querySelector('#efficiencySlider').value) / 100
        };
    }

    // 分析当前布局
    async analyzeCurrentLayout(model) {
        const analysisResults = document.querySelector('#analysisResults');

        // 模拟分析过程
        setTimeout(() => {
            const analysis = this.performLayoutAnalysis(model);
            this.displayAnalysisResults(analysisResults, analysis);
        }, 2000);
    }

    // 执行布局分析
    performLayoutAnalysis(model) {
        const analysis = {
            circulation: this.analyzeCirculation(model),
            functionality: this.analyzeFunctionality(model),
            environment: this.analyzeEnvironment(model),
            safety: this.analyzeSafety(model),
            efficiency: this.analyzeEfficiency(model)
        };

        analysis.overall = this.calculateOverallScore(analysis);
        return analysis;
    }

    // 分析流线
    analyzeCirculation(model) {
        const score = Math.random() * 40 + 50; // 模拟评分 50-90
        const issues = [];

        if (score < 70) {
            issues.push('主要流线过长，建议重新规划');
            issues.push('入口到工作区域距离过远');
        }

        if (score < 60) {
            issues.push('存在回形流线，效率较低');
        }

        return {
            score: Math.round(score),
            issues: issues,
            recommendations: [
                '优化入口位置，缩短到达主要功能区的距离',
                '增加次要出入口，分散人流',
                '调整功能区域位置，形成高效流线'
            ]
        };
    }

    // 分析功能性
    analyzeFunctionality(model) {
        const score = Math.random() * 35 + 55; // 模拟评分 55-90
        const issues = [];

        if (score < 75) {
            issues.push('噪音敏感区域与噪音源过近');
            issues.push('私密功能区缺乏隐私保护');
        }

        return {
            score: Math.round(score),
            issues: issues,
            recommendations: [
                '将安静区域远离嘈杂功能区',
                '调整会议室位置，避免干扰',
                '优化储藏空间布局，提高便利性'
            ]
        };
    }

    // 分析环境
    analyzeEnvironment(model) {
        const score = Math.random() * 30 + 60; // 模拟评分 60-90
        return {
            score: Math.round(score),
            issues: [
                '部分工作区域自然采光不足',
                '通风路径不够顺畅'
            ],
            recommendations: [
                '调整工作区域靠近窗户',
                '优化通风口位置',
                '增加天窗或光井改善采光'
            ]
        };
    }

    // 分析安全性
    analyzeSafety(model) {
        const score = Math.random() * 25 + 65; // 模拟评分 65-90
        return {
            score: Math.round(score),
            issues: [
                '疏散距离超过规范要求',
                '无障碍通道宽度不足'
            ],
            recommendations: [
                '增加紧急出口',
                '优化疏散路径',
                '加宽无障碍通道至1.5米'
            ]
        };
    }

    // 分析空间效率
    analyzeEfficiency(model) {
        const totalArea = model.structure.dimensions.width * model.structure.dimensions.length;
        const usedArea = model.functions.reduce((sum, func) => sum + func.area, 0);
        const efficiency = (usedArea / totalArea) * 100;

        return {
            score: Math.round(efficiency),
            issues: efficiency < 75 ? ['空间利用率偏低', '存在较多无效空间'] : [],
            recommendations: [
                '优化功能区域形状，减少浪费',
                '合理利用角落空间',
                '考虑多功能空间设计'
            ]
        };
    }

    // 计算总体评分
    calculateOverallScore(analysis) {
        const weighted =
            analysis.circulation.score * this.optimizationWeights.circulation +
            analysis.functionality.score * this.optimizationWeights.functionality +
            analysis.environment.score * this.optimizationWeights.environment +
            analysis.safety.score * this.optimizationWeights.safety +
            analysis.efficiency.score * this.optimizationWeights.efficiency;

        return Math.round(weighted);
    }

    // 显示分析结果
    displayAnalysisResults(container, analysis) {
        container.innerHTML = `
            <div class="analysis-summary">
                <div class="overall-score">
                    <div class="score-circle ${this.getScoreClass(analysis.overall)}">
                        <span class="score-number">${analysis.overall}</span>
                        <span class="score-label">总分</span>
                    </div>
                </div>
                <div class="detailed-scores">
                    <div class="score-item">
                        <span class="score-name">流线效率</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${analysis.circulation.score}%"></div>
                        </div>
                        <span class="score-value">${analysis.circulation.score}</span>
                    </div>
                    <div class="score-item">
                        <span class="score-name">功能布局</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${analysis.functionality.score}%"></div>
                        </div>
                        <span class="score-value">${analysis.functionality.score}</span>
                    </div>
                    <div class="score-item">
                        <span class="score-name">环境舒适</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${analysis.environment.score}%"></div>
                        </div>
                        <span class="score-value">${analysis.environment.score}</span>
                    </div>
                    <div class="score-item">
                        <span class="score-name">安全性</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${analysis.safety.score}%"></div>
                        </div>
                        <span class="score-value">${analysis.safety.score}</span>
                    </div>
                    <div class="score-item">
                        <span class="score-name">空间效率</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${analysis.efficiency.score}%"></div>
                        </div>
                        <span class="score-value">${analysis.efficiency.score}</span>
                    </div>
                </div>
            </div>

            <div class="issues-section">
                <h5>发现的问题</h5>
                <ul class="issues-list">
                    ${Object.values(analysis).flatMap(item => item.issues || []).map(issue => `<li>${issue}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    // 获取评分等级样式
    getScoreClass(score) {
        if (score >= 80) return 'excellent';
        if (score >= 70) return 'good';
        if (score >= 60) return 'fair';
        return 'poor';
    }

    // 执行优化
    async performOptimization(dialog, model) {
        const startBtn = dialog.querySelector('#startOptimization');
        const applyBtn = dialog.querySelector('#applyOptimization');
        const suggestionsContainer = dialog.querySelector('#optimizationSuggestions');

        startBtn.disabled = true;
        startBtn.textContent = '优化中...';

        // 显示优化进度
        suggestionsContainer.innerHTML = `
            <div class="optimization-progress">
                <div class="progress-steps">
                    <div class="step active">分析当前布局</div>
                    <div class="step active">生成优化方案</div>
                    <div class="step">评估方案效果</div>
                    <div class="step">完成优化</div>
                </div>
                <p>正在运行AI优化算法...</p>
            </div>
        `;

        // 模拟优化过程
        setTimeout(() => {
            const optimizedLayout = this.generateOptimizedLayout(model);
            this.displayOptimizationResults(suggestionsContainer, optimizedLayout);

            startBtn.disabled = false;
            startBtn.textContent = '重新优化';
            applyBtn.disabled = false;
        }, 3000);
    }

    // 生成优化布局
    generateOptimizedLayout(model) {
        // 模拟AI优化算法结果
        const improvements = [
            {
                type: 'circulation',
                title: '流线优化方案',
                description: '重新规划主要流线，减少30%的步行距离',
                changes: [
                    '将入口移至空间中心位置',
                    '调整工作区域布局，形成环形流线',
                    '增加次要出入口，分散人流'
                ],
                improvement: '+25分'
            },
            {
                type: 'functionality',
                title: '功能区域调整',
                description: '优化功能区域邻接关系，提升使用效率',
                changes: [
                    '会议室移至安静区域',
                    '休息区远离噪音源',
                    '储藏空间靠近使用频率高的区域'
                ],
                improvement: '+18分'
            },
            {
                type: 'environment',
                title: '环境质量提升',
                description: '优化采光和通风，改善室内环境',
                changes: [
                    '工作区域重新布置在南向',
                    '调整通风口位置',
                    '增加天窗改善深度空间采光'
                ],
                improvement: '+15分'
            }
        ];

        return {
            improvements: improvements,
            overallImprovement: '+58分',
            newScore: 85,
            estimatedTime: '2-3周',
            estimatedCost: '中等改造成本'
        };
    }

    // 显示优化结果
    displayOptimizationResults(container, optimizedLayout) {
        container.innerHTML = `
            <div class="optimization-results">
                <div class="results-summary">
                    <h5>优化方案概览</h5>
                    <div class="summary-stats">
                        <div class="stat-item">
                            <span class="stat-label">预期评分提升</span>
                            <span class="stat-value positive">${optimizedLayout.overallImprovement}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">优化后评分</span>
                            <span class="stat-value">${optimizedLayout.newScore}分</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">实施周期</span>
                            <span class="stat-value">${optimizedLayout.estimatedTime}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">改造成本</span>
                            <span class="stat-value">${optimizedLayout.estimatedCost}</span>
                        </div>
                    </div>
                </div>

                <div class="improvement-list">
                    <h5>具体优化方案</h5>
                    ${optimizedLayout.improvements.map(improvement => `
                        <div class="improvement-card">
                            <div class="improvement-header">
                                <h6>${improvement.title}</h6>
                                <span class="improvement-score">${improvement.improvement}</span>
                            </div>
                            <p class="improvement-desc">${improvement.description}</p>
                            <ul class="change-list">
                                ${improvement.changes.map(change => `<li>${change}</li>`).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>

                <div class="implementation-plan">
                    <h5>实施建议</h5>
                    <div class="plan-phases">
                        <div class="phase-item">
                            <span class="phase-number">1</span>
                            <div class="phase-content">
                                <h6>规划阶段</h6>
                                <p>详细测量现有空间，制定具体实施方案</p>
                            </div>
                        </div>
                        <div class="phase-item">
                            <span class="phase-number">2</span>
                            <div class="phase-content">
                                <h6>结构调整</h6>
                                <p>进行必要的墙体改造和门窗调整</p>
                            </div>
                        </div>
                        <div class="phase-item">
                            <span class="phase-number">3</span>
                            <div class="phase-content">
                                <h6>功能重组</h6>
                                <p>按优化方案重新布置功能区域</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 应用优化布局
    applyOptimizedLayout(dialog, model) {
        // 模拟应用优化方案
        alert('优化方案应用功能开发中...\n将自动更新3D模型显示优化后的布局');

        // 关闭对话框
        dialog.remove();
    }
}

// 全局布局优化器实例
window.layoutOptimizer = new LayoutOptimizer();