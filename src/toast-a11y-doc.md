# Toast 消息提示组件 - 无障碍使用文档

## 1. 概述

`.toast` 是一个轻量级的非模态消息提示组件，用于向用户展示操作反馈（成功、错误、警告、信息）。本文档说明该组件的无障碍（Accessibility）实现方式，帮助开发者理解其 ARIA 属性的选择依据和自动消失动画的行为。

---

## 2. ARIA 属性说明

### 2.1 `role="alert"`

```html
<div class="toast toast--success" role="alert" aria-live="polite" aria-atomic="true">
  ...
</div>
```

**用途：** 将 Toast 标记为「警报」角色，通知辅助技术（如屏幕阅读器）这是一个重要的、需要立即引起用户注意的消息。

**行为：**
- 当带有 `role="alert"` 的元素被添加到 DOM 时，支持 ARIA 的屏幕阅读器会自动朗读其文本内容，无需用户主动将焦点移动到该元素上。
- 该角色隐式等同于 `aria-live="assertive"`，即消息会打断当前正在朗读的内容立即播报。

**注意：** 由于 `role="alert"` 默认暗示 `assertive` 级别，本组件同时显式声明 `aria-live="polite"` 以覆盖为更温和的播报策略（见 2.2 节），避免频繁 Toast 对屏幕阅读器用户造成干扰。

### 2.2 `aria-live="polite"`

```html
<div class="toast" role="alert" aria-live="polite" aria-atomic="true">
```

**用途：** 控制屏幕阅读器播报 Toast 内容的时机策略。

| 属性值 | 行为 |
|--------|------|
| `assertive`（`role="alert"` 默认） | 立即打断当前朗读，插入 Toast 内容 |
| **`polite`**（本组件显式设置） | 等待当前朗读完成后再播报 Toast 内容 |

**选择 `polite` 的原因：**
- Toast 消息通常为非关键性反馈（如"保存成功"），不应打断用户当前的阅读流。
- 对于错误类等关键 Toast，可酌情改为 `aria-live="assertive"` 以确保即时通知。
- 在批量触发多个 Toast 的场景下，`polite` 模式可避免屏幕阅读器被频繁的断言式播报淹没。

### 2.3 `aria-atomic="true"`

```html
<div class="toast" role="alert" aria-live="polite" aria-atomic="true">
```

**用途：** 当 Toast 区域内容发生变化时，屏幕阅读器将整条消息作为一个整体朗读，而非只朗读变化的部分。

**示例：** 如果 Toast 包含标题"操作成功"和描述"文件已保存"，开启 `aria-atomic="true"` 后屏幕阅读器会完整朗读"操作成功，文件已保存"，而不是只朗读其中变化的片段。

### 2.4 关闭按钮的 `aria-label`

```html
<button class="toast__close" aria-label="Close notification">
  <svg>...</svg>
</button>
```

关闭按钮仅包含 SVG 图标，没有可见文本。通过 `aria-label` 为屏幕阅读器提供可操作的语义描述。

### 2.5 装饰性图标的 `aria-hidden`

```html
<span class="toast__icon" aria-hidden="true">
  <svg>...</svg>
</span>
```

Toast 的类型图标是纯装饰性元素，其含义已通过标题文本传达。使用 `aria-hidden="true"` 将其从无障碍树中隐藏，避免屏幕阅读器朗读无意义的图标信息。

---

## 3. 自动消失动画实现

### 3.1 动画流程

Toast 的生命周期包含以下阶段：

```
[创建] → 滑入动画 (toast-slide-in) → [展示中] → 滑出动画 (toast-slide-out) → [移除DOM]
              350ms                       5s (默认)          300ms
```

### 3.2 CSS 关键帧动画

**入场动画 — `toast-slide-in`：**
```css
@keyframes toast-slide-in {
  from {
    transform: translateX(120%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```
Toast 从视口右侧滑入，持续 350ms，使用 `cubic-bezier(0.21, 1.02, 0.73, 1)` 缓动函数产生轻微弹性效果。

**退场动画 — `toast-slide-out`：**
```css
@keyframes toast-slide-out {
  from {
    transform: translateX(0);
    opacity: 1;
    max-height: 200px;
    margin-bottom: 0;
    padding-top: 1rem;
    padding-bottom: 1rem;
  }
  to {
    transform: translateX(120%);
    opacity: 0;
    max-height: 0;
    margin-bottom: -0.75rem;
    padding-top: 0;
    padding-bottom: 0;
  }
}
```
退场时 Toast 向右滑出并渐隐，同时 `max-height` 收缩为 0，使后续 Toast 平滑上移，避免突兀的布局跳动。

### 3.3 进度条指示器

```css
.toast__progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  animation: toast-progress-shrink linear forwards;
}
```

底部的进度条以线性动画从 100% 宽度收缩至 0%，为用户提供一个可视化的剩余时间指示。该进度条设置 `aria-hidden`（通过 CSS 类无文本内容），不对屏幕阅读器可见。

### 3.4 悬停暂停机制

```css
.toast:hover .toast__progress {
  animation-play-state: paused;
}
```

```javascript
el.addEventListener('mouseenter', pauseTimer);  // 暂停自动消失计时
el.addEventListener('mouseleave', startTimer);  // 恢复自动消失计时
```

当鼠标悬停在 Toast 上时：
1. CSS 暂停进度条动画
2. JavaScript 暂停自动消失定时器
3. 鼠标移出后恢复倒计时

这使得用户在阅读 Toast 内容时不会被自动消失打断。

### 3.5 `prefers-reduced-motion` 支持

```css
@media (prefers-reduced-motion: reduce) {
  .toast--entering { animation-duration: 0.01ms; }
  .toast--exiting  { animation-duration: 0.01ms; }
  .toast__progress { animation: none; display: none; }
}
```

当用户在系统设置中启用了「减少动画效果」时，Toast 几乎瞬间出现和消失，避免动画引起的眩晕或不适。

---

## 4. 已知无障碍限制

### 屏幕阅读器焦点管理（未实现）

当前实现在 Toast 自动消失或手动关闭后，**不会主动管理焦点的回归行为**。具体表现为：

- **手动关闭场景：** 当用户通过 Tab 键聚焦到 Toast 的关闭按钮并点击关闭后，Toast 从 DOM 中移除，此时焦点会回退到 `<body>` 元素。用户需要重新 Tab 导航到之前的交互位置。
- **自动消失场景：** Toast 被移除后，如果屏幕阅读器正在朗读该 Toast 内容，朗读可能会中断。焦点不会自动转移到页面上的其他有意义元素。

**未实现的原因与考量：**
- 自动转移焦点可能打断用户的当前操作流，尤其在用户正在阅读页面其他内容时。
- 对于 `polite` 模式的非关键 Toast，强制焦点转移反而会降低无障碍体验。
- 如需实现焦点管理，建议仅对 `assertive`（关键错误）类型的 Toast 在关闭后将焦点恢复到触发该操作的按钮上，而非对所有 Toast 实施。

**推荐的改进方向（非本组件范围）：**
1. 在触发 Toast 前记录 `document.activeElement`。
2. 对于关键错误 Toast，关闭后通过 `previousElement.focus()` 恢复焦点。
3. 配合 `aria-describedby` 将 Toast 内容关联到触发元素，供屏幕阅读器用户在需要时回溯。

---

## 5. 键盘操作

| 按键 | 操作 |
|------|------|
| `Tab` | 导航到 Toast 的关闭按钮 |
| `Enter` / `Space` | 激活关闭按钮，手动关闭 Toast |

Toast 的关闭按钮是唯一的可聚焦元素，支持标准的键盘交互。按钮具备 `:focus-visible` 样式以提供清晰的焦点指示。

---

## 6. 文件结构

```
src/
├── toast.html      — 演示页面（可直接在浏览器中打开）
├── toast.css       — 组件样式与动画定义
├── toast.js        — 组件行为逻辑（创建、关闭、自动消失）
└── toast-a11y-doc.md — 本文档
```

## 7. 使用方式

直接在浏览器中打开 `src/toast.html` 即可运行演示，点击不同类型的按钮触发 Toast 消息。
