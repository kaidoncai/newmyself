// AI灯光设计生成器核心功能

class LightingDesigner {
    constructor() {
        this.lightingData = {
            office: { lux: 500, ratio: 1.2, efficiency: 0.8 },
            home: { lux: 200, ratio: 1.5, efficiency: 0.7 },
            restaurant: { lux: 150, ratio: 2.0, efficiency: 0.6 },
            retail: { lux: 750, ratio: 1.0, efficiency: 0.9 },
            gallery: { lux: 300, ratio: 1.8, efficiency: 0.85 },
            hotel: { lux: 400, ratio: 1.3, efficiency: 0.8 }
        };

        this.ledTypes = [
            { name: 'LED筒灯', power: 12, luminous: 1200, price: 150 },
            { name: 'LED射灯', power: 8, luminous: 800, price: 120 },
            { name: 'LED面板灯', power: 36, luminous: 3600, price: 280 },
            { name: 'LED轨道灯', power: 15, luminous: 1500, price: 200 },
            { name: 'LED条形灯', power: 24, luminous: 2400, price: 180 }
        ];
    }

    // 计算所需光通量
    calculateLuminousFlux(area, spaceType) {
        const requirements = this.lightingData[spaceType];
        return area * requirements.lux * requirements.ratio;
    }

    // 选择最优灯具组合
    selectOptimalFixtures(totalFlux, energyLevel) {
        const fixtures = [];
        let remainingFlux = totalFlux;

        // 根据能耗要求选择灯具类型
        const sortedLEDs = [...this.ledTypes].sort((a, b) => {
            if (energyLevel === 'eco') {
                return (b.luminous / b.power) - (a.luminous / a.power); // 光效优先
            } else if (energyLevel === 'performance') {
                return b.luminous - a.luminous; // 光通量优先
            } else {
                return (b.luminous / b.price) - (a.luminous / a.price); // 性价比优先
            }
        });

        for (let led of sortedLEDs) {
            if (remainingFlux > 0) {
                const quantity = Math.ceil(remainingFlux / led.luminous * 0.6);
                if (quantity > 0) {
                    fixtures.push({
                        ...led,
                        quantity: quantity,
                        totalPower: led.power * quantity,
                        totalCost: led.price * quantity
                    });
                    remainingFlux -= led.luminous * quantity;
                }
            }
        }

        return fixtures;
    }

    // 计算布局建议
    calculateLayout(length, width, height, fixtures) {
        const layout = [];

        fixtures.forEach(fixture => {
            const spacing = Math.sqrt((length * width) / fixture.quantity);
            const rows = Math.ceil(length / spacing);
            const cols = Math.ceil(width / spacing);

            layout.push({
                type: fixture.name,
                quantity: fixture.quantity,
                arrangement: `${rows} × ${cols}`,
                spacing: `${spacing.toFixed(1)}m`,
                height: `${height - 0.5}m`
            });
        });

        return layout;
    }

    // 计算能耗分析
    calculateEnergyAnalysis(fixtures) {
        const totalPower = fixtures.reduce((sum, f) => sum + f.totalPower, 0);
        const dailyUsage = totalPower * 10 / 1000; // 假设每天使用10小时
        const yearlyUsage = dailyUsage * 365;
        const yearlyCost = yearlyUsage * 0.8; // 假设电费0.8元/度

        return {
            totalPower: totalPower,
            dailyUsage: dailyUsage.toFixed(2),
            yearlyUsage: yearlyUsage.toFixed(0),
            yearlyCost: yearlyCost.toFixed(0)
        };
    }
}

// 全局实例
const designer = new LightingDesigner();

// 生成灯光方案主函数
function generateLighting() {
    const length = parseFloat(document.getElementById('roomLength').value);
    const width = parseFloat(document.getElementById('roomWidth').value);
    const height = parseFloat(document.getElementById('roomHeight').value);
    const spaceType = document.getElementById('spaceType').value;
    const energyLevel = document.getElementById('energyLevel').value;

    // 参数验证
    if (!length || !width || !height || length <= 0 || width <= 0 || height <= 0) {
        alert('请输入有效的房间尺寸');
        return;
    }

    const area = length * width;

    // 计算灯光方案
    const totalFlux = designer.calculateLuminousFlux(area, spaceType);
    const fixtures = designer.selectOptimalFixtures(totalFlux, energyLevel);
    const layout = designer.calculateLayout(length, width, height, fixtures);
    const energy = designer.calculateEnergyAnalysis(fixtures);

    // 显示结果
    displayResults(area, fixtures, layout, energy, spaceType);
}

// 显示生成结果
function displayResults(area, fixtures, layout, energy, spaceType) {
    const resultsContainer = document.getElementById('lightingResults');

    const spaceTypeNames = {
        office: '办公室',
        home: '家居客厅',
        restaurant: '餐厅',
        retail: '零售商店',
        gallery: '展览空间',
        hotel: '酒店大堂'
    };

    resultsContainer.innerHTML = `
        <div class="result-summary">
            <h4>设计概览</h4>
            <p><strong>空间类型：</strong>${spaceTypeNames[spaceType]}</p>
            <p><strong>空间面积：</strong>${area.toFixed(1)} m²</p>
            <p><strong>推荐方案：</strong>共${fixtures.length}种灯具类型</p>
        </div>

        <div class="fixtures-table">
            <h4>灯具配置清单</h4>
            <table>
                <thead>
                    <tr>
                        <th>灯具类型</th>
                        <th>数量</th>
                        <th>单灯功率</th>
                        <th>总功率</th>
                        <th>预估造价</th>
                    </tr>
                </thead>
                <tbody>
                    ${fixtures.map(f => `
                        <tr>
                            <td>${f.name}</td>
                            <td>${f.quantity}个</td>
                            <td>${f.power}W</td>
                            <td>${f.totalPower}W</td>
                            <td>¥${f.totalCost}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="layout-plan">
            <h4>布局建议</h4>
            ${layout.map(l => `
                <div class="layout-item">
                    <strong>${l.type}：</strong>
                    ${l.quantity}个灯具，建议${l.arrangement}排列，
                    间距${l.spacing}，安装高度${l.height}
                </div>
            `).join('')}
        </div>

        <div class="energy-analysis">
            <h4>能耗分析</h4>
            <div class="energy-stats">
                <div class="stat-item">
                    <span class="stat-label">总装机功率</span>
                    <span class="stat-value">${energy.totalPower}W</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">日均耗电</span>
                    <span class="stat-value">${energy.dailyUsage}度</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">年耗电量</span>
                    <span class="stat-value">${energy.yearlyUsage}度</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">年电费预估</span>
                    <span class="stat-value">¥${energy.yearlyCost}</span>
                </div>
            </div>
        </div>

        <div class="action-buttons">
            <button onclick="exportPlan()">导出方案</button>
            <button onclick="generate3DPreview()">3D预览</button>
            <button onclick="optimizePlan()">方案优化</button>
        </div>
    `;
}

// 导出方案功能
function exportPlan() {
    alert('方案导出功能开发中...\n将支持PDF和CAD格式导出');
}

// 3D预览功能
function generate3DPreview() {
    alert('3D预览功能开发中...\n将提供WebGL实时渲染');
}

// 方案优化功能
function optimizePlan() {
    alert('AI优化功能开发中...\n将基于更多参数进行智能优化');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 可以添加一些初始化代码
    console.log('AI灯光设计生成器已加载');
});