// 智能色彩搭配系统核心功能

class SmartColorSystem {
    constructor() {
        this.selectedEmotion = null;

        // 色彩数据库
        this.colorPalettes = {
            modern: {
                calm: ['#F5F5F5', '#E8E8E8', '#D0D0D0', '#A0A0A0', '#707070'],
                energetic: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
                luxury: ['#2C3E50', '#34495E', '#BDC3C7', '#ECF0F1', '#E67E22'],
                warm: ['#F39C12', '#E74C3C', '#D35400', '#F1C40F', '#E67E22'],
                professional: ['#34495E', '#2C3E50', '#BDC3C7', '#95A5A6', '#7F8C8D'],
                creative: ['#9B59B6', '#3498DB', '#E74C3C', '#F39C12', '#2ECC71']
            },
            classical: {
                calm: ['#F8F6F0', '#E8DCC0', '#D4B896', '#C19A6B', '#A0522D'],
                energetic: ['#8B0000', '#DC143C', '#B22222', '#CD5C5C', '#F08080'],
                luxury: ['#800020', '#722F37', '#B8860B', '#DAA520', '#FFD700'],
                warm: ['#DEB887', '#D2B48C', '#BC8F8F', '#CD853F', '#A0522D'],
                professional: ['#2F4F4F', '#696969', '#A9A9A9', '#D3D3D3', '#F5F5DC'],
                creative: ['#8B008B', '#9932CC', '#8A2BE2', '#9370DB', '#DDA0DD']
            }
        };

        // 情感色彩映射
        this.emotionColors = {
            calm: { primary: '#E8F4FD', accent: '#B3D9FF', description: '平静的蓝色调，营造宁静氛围' },
            energetic: { primary: '#FFE5B4', accent: '#FF9500', description: '活力的橙黄色调，激发活力' },
            luxury: { primary: '#F5F1EB', accent: '#8B7355', description: '奢华的金棕色调，彰显品质' },
            warm: { primary: '#FFF2E6', accent: '#D2691E', description: '温暖的橙色调，增加亲切感' },
            professional: { primary: '#F8F9FA', accent: '#495057', description: '专业的灰色调，体现严谨' },
            creative: { primary: '#F8E8FF', accent: '#8A2BE2', description: '创意的紫色调，激发想象' }
        };

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // 情感按钮点击事件
        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedEmotion = e.target.dataset.emotion;
            });
        });
    }

    // 生成色彩方案
    generateColorScheme(spaceCategory, emotion, style, colorTemp, saturation) {
        const baseColors = this.getBaseColors(style, emotion);
        const adjustedColors = this.adjustColorsForPreferences(baseColors, colorTemp, saturation);
        const complementaryColors = this.generateComplementaryColors(adjustedColors);

        return {
            primary: adjustedColors,
            complementary: complementaryColors,
            emotion: this.emotionColors[emotion],
            applications: this.generateApplicationSuggestions(spaceCategory, adjustedColors)
        };
    }

    // 获取基础色彩
    getBaseColors(style, emotion) {
        const styleColors = this.colorPalettes[style] || this.colorPalettes.modern;
        return styleColors[emotion] || styleColors.calm;
    }

    // 根据偏好调整色彩
    adjustColorsForPreferences(colors, colorTemp, saturation) {
        return colors.map(color => {
            let hsl = this.hexToHsl(color);

            // 调整色温
            if (colorTemp > 5) {
                hsl.h = (hsl.h + (colorTemp - 5) * 10) % 360;
            } else {
                hsl.h = (hsl.h - (5 - colorTemp) * 10 + 360) % 360;
            }

            // 调整饱和度
            hsl.s = Math.max(0, Math.min(100, hsl.s + (saturation - 5) * 10));

            return this.hslToHex(hsl);
        });
    }

    // 生成互补色彩
    generateComplementaryColors(colors) {
        return colors.map(color => {
            let hsl = this.hexToHsl(color);
            hsl.h = (hsl.h + 180) % 360;
            return this.hslToHex(hsl);
        });
    }

    // 生成应用建议
    generateApplicationSuggestions(spaceCategory, colors) {
        const suggestions = {
            residential: [
                { area: '主墙面', color: colors[0], description: '营造空间主色调' },
                { area: '装饰墙面', color: colors[1], description: '增加层次感' },
                { area: '家具配色', color: colors[2], description: '与空间和谐统一' },
                { area: '软装点缀', color: colors[3], description: '活跃空间氛围' }
            ],
            commercial: [
                { area: '品牌主色', color: colors[0], description: '体现品牌形象' },
                { area: '展示区域', color: colors[1], description: '突出产品展示' },
                { area: '休息区域', color: colors[2], description: '提供舒适体验' },
                { area: '引导标识', color: colors[3], description: '清晰导向功能' }
            ],
            office: [
                { area: '工作区域', color: colors[0], description: '提高工作效率' },
                { area: '会议空间', color: colors[1], description: '促进交流沟通' },
                { area: '休闲区域', color: colors[2], description: '缓解工作压力' },
                { area: '通道走廊', color: colors[3], description: '引导空间流线' }
            ]
        };

        return suggestions[spaceCategory] || suggestions.commercial;
    }

    // 颜色转换工具函数
    hexToHsl(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return { h: h * 360, s: s * 100, l: l * 100 };
    }

    hslToHex(hsl) {
        const h = hsl.h / 360;
        const s = hsl.s / 100;
        const l = hsl.l / 100;

        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };

        let r, g, b;
        if (s === 0) {
            r = g = b = l;
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }

        const toHex = (c) => {
            const hex = Math.round(c * 255).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };

        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
}

// 全局实例
const colorSystem = new SmartColorSystem();

// 生成色彩方案主函数
function generateColorScheme() {
    const spaceCategory = document.getElementById('spaceCategory').value;
    const emotion = colorSystem.selectedEmotion;
    const style = document.getElementById('designStyle').value;
    const colorTemp = parseInt(document.getElementById('colorTemp').value);
    const saturation = parseInt(document.getElementById('saturation').value);

    if (!emotion) {
        alert('请选择情感目标');
        return;
    }

    const scheme = colorSystem.generateColorScheme(spaceCategory, emotion, style, colorTemp, saturation);
    displayColorResults(scheme);
}

// 显示色彩结果
function displayColorResults(scheme) {
    const resultsContainer = document.getElementById('colorResults');

    resultsContainer.innerHTML = `
        <div class="color-scheme-display">
            <div class="emotion-info">
                <h4>情感色彩分析</h4>
                <div class="emotion-preview" style="background: linear-gradient(135deg, ${scheme.emotion.primary}, ${scheme.emotion.accent});">
                    <p>${scheme.emotion.description}</p>
                </div>
            </div>

            <div class="color-palettes">
                <div class="palette-section">
                    <h4>主色调方案</h4>
                    <div class="color-row">
                        ${scheme.primary.map((color, index) => `
                            <div class="color-item">
                                <div class="color-square" style="background-color: ${color};" onclick="copyColor('${color}')"></div>
                                <span class="color-code">${color}</span>
                                <span class="color-name">主色${index + 1}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="palette-section">
                    <h4>辅助色调方案</h4>
                    <div class="color-row">
                        ${scheme.complementary.map((color, index) => `
                            <div class="color-item">
                                <div class="color-square" style="background-color: ${color};" onclick="copyColor('${color}')"></div>
                                <span class="color-code">${color}</span>
                                <span class="color-name">辅色${index + 1}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="application-guide">
                <h4>应用建议</h4>
                <div class="applications-grid">
                    ${scheme.applications.map(app => `
                        <div class="application-item">
                            <div class="app-color" style="background-color: ${app.color};"></div>
                            <div class="app-info">
                                <h5>${app.area}</h5>
                                <p>${app.description}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="action-buttons">
                <button onclick="exportColorScheme()">导出配色</button>
                <button onclick="generateVariations()">生成变化</button>
                <button onclick="colorHarmonyAnalysis()">和谐度分析</button>
            </div>
        </div>
    `;
}

// 复制颜色代码
function copyColor(color) {
    navigator.clipboard.writeText(color).then(() => {
        alert(`颜色代码 ${color} 已复制到剪贴板`);
    });
}

// 导出配色方案
function exportColorScheme() {
    alert('配色方案导出功能开发中...\n将支持Adobe、Sketch等格式');
}

// 生成配色变化
function generateVariations() {
    alert('配色变化生成功能开发中...\n将提供同色系和类似色变化');
}

// 色彩和谐度分析
function colorHarmonyAnalysis() {
    alert('和谐度分析功能开发中...\n将提供专业的色彩理论分析');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('智能色彩搭配系统已加载');
});