// 平面图生成功能模块

class FloorPlanGenerator {
    constructor() {
        this.canvas = null;
        this.context = null;
        this.scale = 20; // 像素/米
        this.gridSize = 1; // 网格间距(米)
        this.colors = {
            wall: '#2C3E50',
            door: '#E74C3C',
            window: '#3498DB',
            furniture: '#8E44AD',
            dimension: '#E67E22',
            grid: '#BDC3C7',
            background: '#FFFFFF',
            text: '#2C3E50'
        };

        this.planSettings = {
            showGrid: true,
            showDimensions: true,
            showFurniture: true,
            showDoors: true,
            showWindows: true,
            showLabels: true,
            paperSize: 'A3',
            orientation: 'landscape'
        };
    }

    // 显示平面图生成对话框
    showFloorPlanDialog(model) {
        const dialog = this.createFloorPlanDialog();
        document.body.appendChild(dialog);

        // 绑定事件
        this.bindFloorPlanEvents(dialog, model);

        // 显示对话框
        setTimeout(() => dialog.classList.add('show'), 10);

        // 初始生成预览
        this.generatePreview(model);
    }

    // 创建平面图对话框
    createFloorPlanDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'floorplan-dialog-overlay';
        dialog.innerHTML = `
            <div class="floorplan-dialog">
                <div class="dialog-header">
                    <h3>生成平面图</h3>
                    <button class="close-btn" onclick="this.closest('.floorplan-dialog-overlay').remove()">&times;</button>
                </div>

                <div class="dialog-content">
                    <div class="floorplan-interface">
                        <!-- 设置面板 -->
                        <div class="settings-panel">
                            <h4>显示设置</h4>
                            <div class="settings-group">
                                <label class="setting-item">
                                    <input type="checkbox" id="showGrid" checked>
                                    <span>显示网格</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="showDimensions" checked>
                                    <span>显示尺寸标注</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="showFurniture" checked>
                                    <span>显示家具</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="showDoors" checked>
                                    <span>显示门</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="showWindows" checked>
                                    <span>显示窗户</span>
                                </label>
                                <label class="setting-item">
                                    <input type="checkbox" id="showLabels" checked>
                                    <span>显示标签</span>
                                </label>
                            </div>

                            <h4>图纸设置</h4>
                            <div class="paper-settings">
                                <div class="input-row">
                                    <label>纸张大小:</label>
                                    <select id="paperSize">
                                        <option value="A4">A4 (210×297mm)</option>
                                        <option value="A3" selected>A3 (297×420mm)</option>
                                        <option value="A2">A2 (420×594mm)</option>
                                        <option value="A1">A1 (594×841mm)</option>
                                    </select>
                                </div>
                                <div class="input-row">
                                    <label>方向:</label>
                                    <select id="orientation">
                                        <option value="portrait">纵向</option>
                                        <option value="landscape" selected>横向</option>
                                    </select>
                                </div>
                                <div class="input-row">
                                    <label>比例:</label>
                                    <select id="drawingScale">
                                        <option value="10">1:10</option>
                                        <option value="20">1:20</option>
                                        <option value="50" selected>1:50</option>
                                        <option value="100">1:100</option>
                                        <option value="200">1:200</option>
                                    </select>
                                </div>
                            </div>

                            <h4>样式设置</h4>
                            <div class="style-settings">
                                <div class="color-setting">
                                    <label>墙体颜色:</label>
                                    <input type="color" id="wallColor" value="#2C3E50">
                                </div>
                                <div class="color-setting">
                                    <label>门窗颜色:</label>
                                    <input type="color" id="doorColor" value="#E74C3C">
                                </div>
                                <div class="input-row">
                                    <label>线条粗细:</label>
                                    <input type="range" id="lineWidth" min="1" max="5" value="2">
                                </div>
                            </div>

                            <button class="btn-primary" id="updatePreview">更新预览</button>
                        </div>

                        <!-- 预览面板 -->
                        <div class="preview-panel">
                            <h4>平面图预览</h4>
                            <div class="canvas-container">
                                <canvas id="floorplanCanvas" width="600" height="400"></canvas>
                            </div>
                            <div class="preview-info">
                                <div class="info-item">
                                    <span>比例: 1:<span id="currentScale">50</span></span>
                                </div>
                                <div class="info-item">
                                    <span>尺寸: <span id="canvasSize">600×400</span></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dialog-footer">
                    <button class="btn-secondary" onclick="this.closest('.floorplan-dialog-overlay').remove()">取消</button>
                    <button class="btn-primary" id="exportPlan">导出平面图</button>
                    <button class="btn-primary" id="exportCAD">导出CAD</button>
                </div>
            </div>
        `;

        return dialog;
    }

    // 绑定平面图事件
    bindFloorPlanEvents(dialog, model) {
        const updateBtn = dialog.querySelector('#updatePreview');
        const exportBtn = dialog.querySelector('#exportPlan');
        const exportCADBtn = dialog.querySelector('#exportCAD');

        updateBtn.addEventListener('click', () => {
            this.updateSettings(dialog);
            this.generatePreview(model);
        });

        exportBtn.addEventListener('click', () => {
            this.exportFloorPlan();
        });

        exportCADBtn.addEventListener('click', () => {
            this.exportCAD(model);
        });

        // 设置变化时自动更新预览
        const checkboxes = dialog.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => {
            cb.addEventListener('change', () => {
                this.updateSettings(dialog);
                this.generatePreview(model);
            });
        });
    }

    // 更新设置
    updateSettings(dialog) {
        this.planSettings = {
            showGrid: dialog.querySelector('#showGrid').checked,
            showDimensions: dialog.querySelector('#showDimensions').checked,
            showFurniture: dialog.querySelector('#showFurniture').checked,
            showDoors: dialog.querySelector('#showDoors').checked,
            showWindows: dialog.querySelector('#showWindows').checked,
            showLabels: dialog.querySelector('#showLabels').checked,
            paperSize: dialog.querySelector('#paperSize').value,
            orientation: dialog.querySelector('#orientation').value
        };

        this.colors.wall = dialog.querySelector('#wallColor').value;
        this.colors.door = dialog.querySelector('#doorColor').value;

        const scaleValue = parseInt(dialog.querySelector('#drawingScale').value);
        this.scale = 600 / scaleValue; // 调整画布比例

        dialog.querySelector('#currentScale').textContent = scaleValue;
    }

    // 生成预览
    generatePreview(model) {
        const canvas = document.querySelector('#floorplanCanvas');
        if (!canvas) return;

        this.canvas = canvas;
        this.context = canvas.getContext('2d');

        // 清空画布
        this.context.clearRect(0, 0, canvas.width, canvas.height);

        // 设置画布样式
        this.context.fillStyle = this.colors.background;
        this.context.fillRect(0, 0, canvas.width, canvas.height);

        // 计算绘制区域
        const bounds = this.calculateBounds(model);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // 保存当前状态并移动到中心
        this.context.save();
        this.context.translate(centerX, centerY);

        // 绘制网格
        if (this.planSettings.showGrid) {
            this.drawGrid(bounds);
        }

        // 绘制墙体
        this.drawWalls(model.structure);

        // 绘制门窗
        if (this.planSettings.showDoors || this.planSettings.showWindows) {
            this.drawElements(model.elements);
        }

        // 绘制功能区域
        this.drawFunctionAreas(model.functions);

        // 绘制尺寸标注
        if (this.planSettings.showDimensions) {
            this.drawDimensions(model.structure);
        }

        // 绘制标题栏
        this.drawTitleBlock(model);

        // 恢复状态
        this.context.restore();
    }

    // 计算边界
    calculateBounds(model) {
        const dimensions = model.structure.dimensions;
        return {
            width: dimensions.width * this.scale,
            height: dimensions.length * this.scale,
            centerX: 0,
            centerY: 0
        };
    }

    // 绘制网格
    drawGrid(bounds) {
        this.context.strokeStyle = this.colors.grid;
        this.context.lineWidth = 0.5;
        this.context.setLineDash([2, 2]);

        const gridSpacing = this.gridSize * this.scale;
        const halfWidth = bounds.width / 2;
        const halfHeight = bounds.height / 2;

        // 垂直线
        for (let x = -halfWidth; x <= halfWidth; x += gridSpacing) {
            this.context.beginPath();
            this.context.moveTo(x, -halfHeight);
            this.context.lineTo(x, halfHeight);
            this.context.stroke();
        }

        // 水平线
        for (let y = -halfHeight; y <= halfHeight; y += gridSpacing) {
            this.context.beginPath();
            this.context.moveTo(-halfWidth, y);
            this.context.lineTo(halfWidth, y);
            this.context.stroke();
        }

        this.context.setLineDash([]);
    }

    // 绘制墙体
    drawWalls(structure) {
        this.context.strokeStyle = this.colors.wall;
        this.context.lineWidth = 3;

        const w = structure.dimensions.width * this.scale;
        const h = structure.dimensions.length * this.scale;
        const halfW = w / 2;
        const halfH = h / 2;

        // 绘制外墙轮廓
        this.context.beginPath();
        this.context.rect(-halfW, -halfH, w, h);
        this.context.stroke();

        // 绘制墙体厚度（双线表示）
        const wallThickness = 0.2 * this.scale; // 假设墙厚20cm
        this.context.lineWidth = 1;
        this.context.beginPath();
        this.context.rect(-halfW + wallThickness, -halfH + wallThickness,
                         w - 2 * wallThickness, h - 2 * wallThickness);
        this.context.stroke();
    }

    // 绘制建筑元素
    drawElements(elements) {
        elements.forEach(element => {
            switch (element.type) {
                case 'door':
                    if (this.planSettings.showDoors) {
                        this.drawDoor(element);
                    }
                    break;
                case 'window':
                    if (this.planSettings.showWindows) {
                        this.drawWindow(element);
                    }
                    break;
            }
        });
    }

    // 绘制门
    drawDoor(door) {
        this.context.strokeStyle = this.colors.door;
        this.context.lineWidth = 2;

        const doorWidth = door.width * this.scale;
        const pos = this.convertPosition(door.position);

        // 绘制门开启弧线
        this.context.beginPath();
        this.context.arc(pos.x, pos.y, doorWidth, 0, Math.PI / 2);
        this.context.stroke();

        // 绘制门框
        this.context.beginPath();
        this.context.moveTo(pos.x, pos.y);
        this.context.lineTo(pos.x + doorWidth, pos.y);
        this.context.stroke();
    }

    // 绘制窗户
    drawWindow(window) {
        this.context.strokeStyle = this.colors.window;
        this.context.lineWidth = 3;

        const windowWidth = window.width * this.scale;
        const pos = this.convertPosition(window.position);

        // 绘制窗户框
        this.context.beginPath();
        this.context.moveTo(pos.x, pos.y);
        this.context.lineTo(pos.x + windowWidth, pos.y);
        this.context.stroke();

        // 绘制窗户分隔
        this.context.lineWidth = 1;
        this.context.beginPath();
        this.context.moveTo(pos.x + windowWidth / 2, pos.y - 5);
        this.context.lineTo(pos.x + windowWidth / 2, pos.y + 5);
        this.context.stroke();
    }

    // 转换位置坐标
    convertPosition(position) {
        const w = this.canvas.width / 2;
        const h = this.canvas.height / 2;

        return {
            x: (position.x * this.scale) - w,
            y: (position.y * this.scale) - h
        };
    }

    // 绘制功能区域
    drawFunctionAreas(functions) {
        if (!this.planSettings.showFurniture) return;

        functions.forEach((func, index) => {
            const color = this.getFunctionColor(func.function);
            this.context.fillStyle = color + '40'; // 透明度
            this.context.strokeStyle = color;
            this.context.lineWidth = 1;

            const x = func.position.x * this.scale - this.canvas.width / 2;
            const y = func.position.y * this.scale - this.canvas.height / 2;
            const w = func.position.width * this.scale;
            const h = func.position.height * this.scale;

            // 绘制区域
            this.context.fillRect(x, y, w, h);
            this.context.strokeRect(x, y, w, h);

            // 绘制标签
            if (this.planSettings.showLabels) {
                this.context.fillStyle = this.colors.text;
                this.context.font = '12px Arial';
                this.context.textAlign = 'center';
                this.context.fillText(func.function, x + w / 2, y + h / 2);
            }
        });
    }

    // 获取功能区域颜色
    getFunctionColor(functionType) {
        const colors = {
            entrance: '#3498DB',
            meeting: '#E74C3C',
            work: '#2ECC71',
            rest: '#F39C12',
            storage: '#9B59B6',
            display: '#1ABC9C'
        };
        return colors[functionType] || '#95A5A6';
    }

    // 绘制尺寸标注
    drawDimensions(structure) {
        this.context.strokeStyle = this.colors.dimension;
        this.context.fillStyle = this.colors.dimension;
        this.context.lineWidth = 1;
        this.context.font = '10px Arial';
        this.context.textAlign = 'center';

        const w = structure.dimensions.width;
        const h = structure.dimensions.length;
        const scaleW = w * this.scale;
        const scaleH = h * this.scale;

        // 顶部尺寸
        this.drawDimensionLine(-scaleW / 2, -scaleH / 2 - 30, scaleW / 2, -scaleH / 2 - 30, `${w}m`);

        // 右侧尺寸
        this.drawDimensionLine(scaleW / 2 + 30, -scaleH / 2, scaleW / 2 + 30, scaleH / 2, `${h}m`);
    }

    // 绘制尺寸线
    drawDimensionLine(x1, y1, x2, y2, text) {
        // 绘制尺寸线
        this.context.beginPath();
        this.context.moveTo(x1, y1);
        this.context.lineTo(x2, y2);
        this.context.stroke();

        // 绘制箭头
        this.drawArrow(x1, y1, x2, y2);

        // 绘制文字
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        this.context.fillText(text, midX, midY - 5);
    }

    // 绘制箭头
    drawArrow(x1, y1, x2, y2) {
        const arrowSize = 5;

        // 起点箭头
        this.context.beginPath();
        this.context.moveTo(x1, y1);
        this.context.lineTo(x1 + arrowSize, y1 - arrowSize);
        this.context.lineTo(x1 + arrowSize, y1 + arrowSize);
        this.context.closePath();
        this.context.fill();

        // 终点箭头
        this.context.beginPath();
        this.context.moveTo(x2, y2);
        this.context.lineTo(x2 - arrowSize, y2 - arrowSize);
        this.context.lineTo(x2 - arrowSize, y2 + arrowSize);
        this.context.closePath();
        this.context.fill();
    }

    // 绘制标题栏
    drawTitleBlock(model) {
        const x = this.canvas.width / 2 - 200;
        const y = this.canvas.height / 2 - 80;

        this.context.strokeStyle = this.colors.text;
        this.context.fillStyle = this.colors.background;
        this.context.lineWidth = 1;

        // 绘制标题框
        this.context.fillRect(x, y, 180, 60);
        this.context.strokeRect(x, y, 180, 60);

        // 绘制标题文字
        this.context.fillStyle = this.colors.text;
        this.context.font = 'bold 14px Arial';
        this.context.textAlign = 'left';
        this.context.fillText('虚拟空间平面图', x + 10, y + 20);

        this.context.font = '10px Arial';
        this.context.fillText(`比例: 1:${document.querySelector('#currentScale')?.textContent || '50'}`, x + 10, y + 35);
        this.context.fillText(`设计师: 蔡启东`, x + 10, y + 50);
    }

    // 导出平面图
    exportFloorPlan() {
        const canvas = this.canvas;
        const link = document.createElement('a');
        link.download = 'floor_plan.png';
        link.href = canvas.toDataURL();
        link.click();
    }

    // 导出CAD格式
    exportCAD(model) {
        const dxfContent = this.generateDXF(model);
        const blob = new Blob([dxfContent], { type: 'application/dxf' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'floor_plan.dxf';
        link.click();

        URL.revokeObjectURL(url);
    }

    // 生成DXF格式内容
    generateDXF(model) {
        let dxf = `0\nSECTION\n2\nHEADER\n`;
        dxf += `9\n$ACADVER\n1\nAC1015\n`;
        dxf += `0\nENDSEC\n`;

        dxf += `0\nSECTION\n2\nENTITIES\n`;

        // 添加墙体线条
        const structure = model.structure;
        const w = structure.dimensions.width;
        const h = structure.dimensions.length;

        // 外墙
        dxf += this.addDXFLine(0, 0, w, 0); // 底边
        dxf += this.addDXFLine(w, 0, w, h); // 右边
        dxf += this.addDXFLine(w, h, 0, h); // 顶边
        dxf += this.addDXFLine(0, h, 0, 0); // 左边

        // 添加门窗
        if (model.elements) {
            model.elements.forEach(element => {
                if (element.type === 'door' || element.type === 'window') {
                    const pos = element.position;
                    dxf += this.addDXFLine(pos.x, pos.y, pos.x + element.width, pos.y);
                }
            });
        }

        dxf += `0\nENDSEC\n`;
        dxf += `0\nEOF\n`;

        return dxf;
    }

    // 添加DXF线条
    addDXFLine(x1, y1, x2, y2) {
        return `0\nLINE\n8\n0\n10\n${x1}\n20\n${y1}\n30\n0\n11\n${x2}\n21\n${y2}\n31\n0\n`;
    }
}

// 全局平面图生成器实例
window.floorPlanGenerator = new FloorPlanGenerator();