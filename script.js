// 全局变量
let currentSection = 'home';
let draggedComponent = null;
let canvasComponents = [];
let userProgress = {
    completedConcepts: 3,
    totalConcepts: 10,
    completedProjects: 1,
    totalProjects: 5,
    badges: 6
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateProgress();
});

// 初始化应用
function initializeApp() {
    // 设置默认显示的部分
    showSection('home');
    
    // 初始化拖拽功能
    initializeDragAndDrop();
    
    // 加载用户数据
    loadUserData();
}

// 设置事件监听器
function setupEventListeners() {
    // 导航链接点击事件
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('href').substring(1);
            showSection(targetSection);
            updateActiveNavLink(this);
        });
    });
    
    // 模态框外部点击关闭
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('learningModal');
        if (e.target === modal) {
            closeLearningModal();
        }
    });
    
    // 键盘事件
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeLearningModal();
        }
    });
}

// 显示指定部分
function showSection(sectionId) {
    // 隐藏所有部分
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // 显示目标部分
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionId;
    }
    
    // 更新导航链接状态
    updateActiveNavLink();
}

// 更新活动导航链接
function updateActiveNavLink(clickedLink = null) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    if (clickedLink) {
        clickedLink.classList.add('active');
    } else {
        const activeLink = document.querySelector(`a[href="#${currentSection}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
}

// 开始学习
function startLearning(conceptId) {
    const modal = document.getElementById('learningModal');
    const modalTitle = document.getElementById('modalTitle');
    
    // 根据概念ID设置不同的内容
    const concepts = {
        'neural-network': {
            title: '神经网络入门',
            content: '学习神经网络的基本结构和工作原理'
        }
    };
    
    const concept = concepts[conceptId];
    if (concept) {
        modalTitle.textContent = concept.title;
        modal.style.display = 'block';
        
        // 添加动画效果
        setTimeout(() => {
            modal.querySelector('.modal-content').style.transform = 'scale(1)';
            modal.querySelector('.modal-content').style.opacity = '1';
        }, 10);
    }
}

// 关闭学习模态框
function closeLearningModal() {
    const modal = document.getElementById('learningModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.style.transform = 'scale(0.8)';
    modalContent.style.opacity = '0';
    
    setTimeout(() => {
        modal.style.display = 'none';
        modalContent.style.transform = 'scale(1)';
        modalContent.style.opacity = '1';
    }, 300);
}

// 检查答案
function checkAnswer() {
    const selectedAnswer = document.querySelector('input[name="q1"]:checked');
    
    if (!selectedAnswer) {
        alert('请选择一个答案！');
        return;
    }
    
    const isCorrect = selectedAnswer.value === 'c';
    
    if (isCorrect) {
        alert('回答正确！🎉 你已经掌握了神经网络的基本概念。');
        // 更新进度
        updateConceptProgress('neural-network');
        closeLearningModal();
    } else {
        alert('回答错误，请重新思考。提示：哪一层是最先接收数据的？');
    }
}

// 更新概念学习进度
function updateConceptProgress(conceptId) {
    // 更新当前概念为已完成
    const currentCard = document.querySelector('.concept-card.current');
    if (currentCard) {
        currentCard.classList.remove('current');
        currentCard.classList.add('completed');
        
        const icon = currentCard.querySelector('.concept-icon i');
        icon.className = 'fas fa-check-circle';
        
        const button = currentCard.querySelector('button');
        button.textContent = '已完成';
        button.classList.remove('btn-primary');
        button.classList.add('btn-small');
    }
    
    // 解锁下一个概念
    const nextCard = document.querySelector('.concept-card.locked');
    if (nextCard) {
        nextCard.classList.remove('locked');
        nextCard.classList.add('current');
        
        const icon = nextCard.querySelector('.concept-icon i');
        icon.className = 'fas fa-play-circle';
        
        const button = nextCard.querySelector('button');
        button.textContent = '开始学习';
        button.classList.add('btn-primary');
        button.disabled = false;
    }
    
    // 更新全局进度
    userProgress.completedConcepts++;
    updateProgress();
    
    // 显示成就通知
    showAchievementNotification('概念掌握者', '完成了一个新的AI概念学习！');
}

// 初始化拖拽功能
function initializeDragAndDrop() {
    const components = document.querySelectorAll('.component');
    const canvas = document.getElementById('buildCanvas');
    
    // 为组件添加拖拽事件
    components.forEach(component => {
        component.addEventListener('dragstart', handleDragStart);
        component.addEventListener('dragend', handleDragEnd);
    });
    
    // 为画布添加拖放事件
    canvas.addEventListener('dragover', handleDragOver);
    canvas.addEventListener('drop', handleDrop);
}

// 拖拽开始
function handleDragStart(e) {
    draggedComponent = {
        type: this.dataset.type,
        html: this.outerHTML,
        text: this.textContent.trim()
    };
    
    this.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'copy';
}

// 拖拽结束
function handleDragEnd(e) {
    this.style.opacity = '1';
}

// 拖拽悬停
function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    
    const canvas = document.getElementById('buildCanvas');
    canvas.style.borderColor = '#667eea';
    canvas.style.backgroundColor = 'rgba(102, 126, 234, 0.05)';
}

// 拖拽放置
function handleDrop(e) {
    e.preventDefault();
    
    const canvas = document.getElementById('buildCanvas');
    canvas.style.borderColor = '#e0e0e0';
    canvas.style.backgroundColor = 'white';
    
    if (draggedComponent) {
        addComponentToCanvas(draggedComponent, e.offsetX, e.offsetY);
        draggedComponent = null;
    }
}

// 添加组件到画布
function addComponentToCanvas(component, x, y) {
    const canvas = document.getElementById('buildCanvas');
    const placeholder = canvas.querySelector('.canvas-placeholder');
    
    // 隐藏占位符
    if (placeholder) {
        placeholder.style.display = 'none';
    }
    
    // 创建组件元素
    const componentElement = document.createElement('div');
    componentElement.className = 'canvas-component';
    componentElement.style.position = 'absolute';
    componentElement.style.left = x + 'px';
    componentElement.style.top = y + 'px';
    componentElement.style.background = 'white';
    componentElement.style.border = '2px solid #667eea';
    componentElement.style.borderRadius = '10px';
    componentElement.style.padding = '1rem';
    componentElement.style.cursor = 'move';
    componentElement.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    componentElement.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="${getComponentIcon(component.type)}"></i>
            <span>${component.text}</span>
            <button onclick="removeComponent(this)" style="margin-left: auto; background: #ff4757; color: white; border: none; border-radius: 50%; width: 20px; height: 20px; cursor: pointer;">×</button>
        </div>
    `;
    
    // 添加到画布
    canvas.appendChild(componentElement);
    
    // 添加到组件数组
    canvasComponents.push({
        id: Date.now(),
        type: component.type,
        element: componentElement,
        x: x,
        y: y
    });
    
    // 使组件可拖拽
    makeComponentDraggable(componentElement);
    
    // 显示成功消息
    showNotification('组件已添加到画布！');
}

// 获取组件图标
function getComponentIcon(type) {
    const icons = {
        'text-input': 'fas fa-keyboard',
        'file-upload': 'fas fa-upload',
        'chatbot': 'fas fa-comments',
        'image-classifier': 'fas fa-image',
        'text-output': 'fas fa-align-left',
        'chart': 'fas fa-chart-bar'
    };
    return icons[type] || 'fas fa-cube';
}

// 使组件可拖拽
function makeComponentDraggable(element) {
    let isDragging = false;
    let startX, startY, initialX, initialY;
    
    element.addEventListener('mousedown', function(e) {
        if (e.target.tagName === 'BUTTON') return;
        
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialX = parseInt(element.style.left);
        initialY = parseInt(element.style.top);
        
        element.style.zIndex = '1000';
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    });
    
    function handleMouseMove(e) {
        if (!isDragging) return;
        
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        element.style.left = (initialX + deltaX) + 'px';
        element.style.top = (initialY + deltaY) + 'px';
    }
    
    function handleMouseUp() {
        isDragging = false;
        element.style.zIndex = 'auto';
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    }
}

// 移除组件
function removeComponent(button) {
    const component = button.closest('.canvas-component');
    if (component) {
        component.remove();
        
        // 从数组中移除
        canvasComponents = canvasComponents.filter(comp => comp.element !== component);
        
        // 如果画布为空，显示占位符
        const canvas = document.getElementById('buildCanvas');
        if (canvasComponents.length === 0) {
            const placeholder = canvas.querySelector('.canvas-placeholder');
            if (placeholder) {
                placeholder.style.display = 'block';
            }
        }
        
        showNotification('组件已移除');
    }
}

// 清空画布
function clearCanvas() {
    const canvas = document.getElementById('buildCanvas');
    const components = canvas.querySelectorAll('.canvas-component');
    
    components.forEach(component => component.remove());
    canvasComponents = [];
    
    const placeholder = canvas.querySelector('.canvas-placeholder');
    if (placeholder) {
        placeholder.style.display = 'block';
    }
    
    showNotification('画布已清空');
}

// 运行项目
function runProject() {
    if (canvasComponents.length === 0) {
        alert('请先添加一些组件到画布！');
        return;
    }
    
    // 模拟运行过程
    showNotification('正在运行项目...');
    
    setTimeout(() => {
        const hasInput = canvasComponents.some(comp => comp.type.includes('input'));
        const hasAI = canvasComponents.some(comp => ['chatbot', 'image-classifier'].includes(comp.type));
        const hasOutput = canvasComponents.some(comp => comp.type.includes('output'));
        
        if (hasInput && hasAI && hasOutput) {
            showNotification('🎉 项目运行成功！你已经构建了一个完整的AI应用！');
            // 更新项目进度
            if (userProgress.completedProjects < userProgress.totalProjects) {
                userProgress.completedProjects++;
                updateProgress();
                showAchievementNotification('项目构建者', '成功构建了一个AI应用！');
            }
        } else {
            let message = '项目运行成功，但建议添加：';
            if (!hasInput) message += '\n- 数据输入组件';
            if (!hasAI) message += '\n- AI模型组件';
            if (!hasOutput) message += '\n- 输出显示组件';
            alert(message);
        }
    }, 2000);
}

// 保存项目
function saveProject() {
    if (canvasComponents.length === 0) {
        alert('没有可保存的内容！');
        return;
    }
    
    const projectData = {
        id: Date.now(),
        name: `AI项目_${new Date().toLocaleDateString()}`,
        components: canvasComponents.map(comp => ({
            type: comp.type,
            x: comp.x,
            y: comp.y
        })),
        createdAt: new Date().toISOString()
    };
    
    // 保存到本地存储
    const savedProjects = JSON.parse(localStorage.getItem('aiProjects') || '[]');
    savedProjects.push(projectData);
    localStorage.setItem('aiProjects', JSON.stringify(savedProjects));
    
    showNotification('项目已保存！');
}

// 更新进度显示
function updateProgress() {
    // 更新路径卡片进度
    const conceptProgress = document.querySelector('.path-card:nth-child(1) .progress');
    const projectProgress = document.querySelector('.path-card:nth-child(2) .progress');
    const badgeProgress = document.querySelector('.path-card:nth-child(3) .progress');
    
    if (conceptProgress) {
        const conceptPercent = (userProgress.completedConcepts / userProgress.totalConcepts) * 100;
        conceptProgress.style.width = conceptPercent + '%';
        
        const conceptText = document.querySelector('.path-card:nth-child(1) .progress-text');
        if (conceptText) {
            conceptText.textContent = `${userProgress.completedConcepts}/${userProgress.totalConcepts} 完成`;
        }
    }
    
    if (projectProgress) {
        const projectPercent = (userProgress.completedProjects / userProgress.totalProjects) * 100;
        projectProgress.style.width = projectPercent + '%';
        
        const projectText = document.querySelector('.path-card:nth-child(2) .progress-text');
        if (projectText) {
            projectText.textContent = `${userProgress.completedProjects}/${userProgress.totalProjects} 完成`;
        }
    }
    
    // 更新个人中心统计
    const profileStats = document.querySelectorAll('.stat-number');
    if (profileStats.length >= 3) {
        profileStats[0].textContent = userProgress.completedConcepts;
        profileStats[1].textContent = userProgress.completedProjects;
        profileStats[2].textContent = userProgress.badges;
    }
}

// 显示通知
function showNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(45deg, #667eea, #764ba2);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 显示成就通知
function showAchievementNotification(title, description) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0);
        background: white;
        padding: 2rem;
        border-radius: 20px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        z-index: 3000;
        text-align: center;
        max-width: 400px;
        transition: transform 0.3s ease;
    `;
    
    notification.innerHTML = `
        <div style="font-size: 3rem; color: #FFD700; margin-bottom: 1rem;">
            <i class="fas fa-trophy"></i>
        </div>
        <h3 style="color: #333; margin-bottom: 0.5rem;">🎉 获得成就！</h3>
        <h4 style="color: #667eea; margin-bottom: 1rem;">${title}</h4>
        <p style="color: #666;">${description}</p>
        <button onclick="this.parentElement.remove()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer;">太棒了！</button>
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.transform = 'translate(-50%, -50%) scale(0)';
            setTimeout(() => {
                if (notification.parentElement) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// 加载用户数据
function loadUserData() {
    const savedData = localStorage.getItem('aiGameUserData');
    if (savedData) {
        const userData = JSON.parse(savedData);
        userProgress = { ...userProgress, ...userData };
    }
}

// 保存用户数据
function saveUserData() {
    localStorage.setItem('aiGameUserData', JSON.stringify(userProgress));
}

// 页面卸载时保存数据
window.addEventListener('beforeunload', saveUserData);

// 添加一些演示功能
function addDemoComponents() {
    // 自动添加一些演示组件
    setTimeout(() => {
        const canvas = document.getElementById('buildCanvas');
        const rect = canvas.getBoundingClientRect();
        
        addComponentToCanvas({
            type: 'text-input',
            text: '文本输入'
        }, 50, 50);
        
        addComponentToCanvas({
            type: 'chatbot',
            text: '聊天机器人'
        }, 200, 100);
        
        addComponentToCanvas({
            type: 'text-output',
            text: '文本显示'
        }, 350, 50);
    }, 1000);
}

// 如果需要演示，可以调用这个函数
// addDemoComponents();