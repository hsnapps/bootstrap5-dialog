/* ================================================
 * BootstrapDialog for Bootstrap 5.3 (Vanilla JS)
 * Ported from nakupanda/bootstrap3-dialog
 * Licensed under The MIT License.
 * ================================================ */
(function (root, factory) {
    "use strict";

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = factory(require('bootstrap'));
    } else if (typeof define === 'function' && define.amd) {
        define('bootstrap-dialog', ['bootstrap'], function (bootstrap) {
            return factory(bootstrap);
        });
    } else {
        root.BootstrapDialog = factory(root.bootstrap);
    }
}(typeof self !== 'undefined' ? self : this, function (bootstrap) {
    "use strict";

    // Helper utilities replacing jQuery
    const isPlainObject = (obj) => Object.prototype.toString.call(obj) === '[object Object]';

    function deepExtend(target, ...sources) {
        for (const source of sources) {
            if (!source) continue;
            for (const key of Object.keys(source)) {
                const val = source[key];
                if (isPlainObject(val)) {
                    target[key] = deepExtend(isPlainObject(target[key]) ? target[key] : {}, val);
                } else if (Array.isArray(val)) {
                    target[key] = val.slice();
                } else if (val !== undefined) {
                    target[key] = val;
                }
            }
        }
        return target;
    }

    function createEl(tag, className = '', attrs = {}) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        for (const [k, v] of Object.entries(attrs)) {
            if (v !== null && v !== undefined) el.setAttribute(k, v);
        }
        return el;
    }

    function appendContent(container, content) {
        if (content === null || content === undefined) return;
        if (content instanceof Node) {
            container.appendChild(content);
        } else if (Array.isArray(content)) {
            content.forEach(item => appendContent(container, item));
        } else {
            container.insertAdjacentHTML('beforeend', String(content));
        }
    }

    // Store button metadata without polluting DOM properties
    const buttonDataMap = new WeakMap();

    /* ================================================
     * Definition of BootstrapDialog
     * ================================================ */
    class BootstrapDialog {
        constructor(options) {
            this.defaultOptions = deepExtend({}, BootstrapDialog.defaultOptions, {
                id: BootstrapDialog.newGuid(),
                buttons: [],
                data: {},
                onshow: null,
                onshown: null,
                onhide: null,
                onhidden: null
            });

            this.indexedButtons = {};
            this.registeredButtonHotkeys = {};
            this.draggableData = {
                isMouseDown: false,
                startX: 0,
                startY: 0,
                offsetX: 0,
                offsetY: 0
            };
            this.realized = false;
            this.opened = false;
            this.bsModal = null;

            this.initOptions(options);
            this.holdThisInstance();
        }

        initOptions(options) {
            this.options = deepExtend({}, this.defaultOptions, options);
            return this;
        }

        holdThisInstance() {
            BootstrapDialog.addDialog(this);
            return this;
        }

        initModalStuff() {
            this.setModal(this.createModal())
                .setModalDialog(this.createModalDialog())
                .setModalContent(this.createModalContent())
                .setModalHeader(this.createModalHeader())
                .setModalBody(this.createModalBody())
                .setModalFooter(this.createModalFooter());

            this.getModal().appendChild(this.getModalDialog());
            this.getModalDialog().appendChild(this.getModalContent());
            this.getModalContent().append(
                this.getModalHeader(),
                this.getModalBody(),
                this.getModalFooter()
            );

            return this;
        }

        createModal() {
            return createEl('div', 'modal', {
                id: this.getId(),
                role: 'dialog',
                'aria-hidden': 'true',
                'aria-labelledby': `${this.getId()}_title`
            });
        }

        getModal() { return this.$modal; }
        setModal($modal) { this.$modal = $modal; return this; }

        createModalDialog() { return createEl('div', 'modal-dialog'); }
        getModalDialog() { return this.$modalDialog; }
        setModalDialog($modalDialog) { this.$modalDialog = $modalDialog; return this; }

        createModalContent() { return createEl('div', 'modal-content'); }
        getModalContent() { return this.$modalContent; }
        setModalContent($modalContent) { this.$modalContent = $modalContent; return this; }

        createModalHeader() { return createEl('div', 'modal-header'); }
        getModalHeader() { return this.$modalHeader; }
        setModalHeader($modalHeader) { this.$modalHeader = $modalHeader; return this; }

        createModalBody() { return createEl('div', 'modal-body'); }
        getModalBody() { return this.$modalBody; }
        setModalBody($modalBody) { this.$modalBody = $modalBody; return this; }

        createModalFooter() { return createEl('div', 'modal-footer'); }
        getModalFooter() { return this.$modalFooter; }
        setModalFooter($modalFooter) { this.$modalFooter = $modalFooter; return this; }

        createDynamicContent(rawContent) {
            let content = typeof rawContent === 'function'
                ? rawContent.call(rawContent, this)
                : rawContent;

            if (typeof content === 'string') {
                content = this.formatStringContent(content);
            }
            return content;
        }

        formatStringContent(content) {
            if (this.options.nl2br) {
                return content.replace(/\r\n/g, '<br />').replace(/[\r\n]/g, '<br />');
            }
            return content;
        }

        setData(key, value) { this.options.data[key] = value; return this; }
        getData(key) { return this.options.data[key]; }

        setId(id) { this.options.id = id; return this; }
        getId() { return this.options.id; }

        getType() { return this.options.type; }
        setType(type) {
            this.options.type = type;
            this.updateType();
            return this;
        }

        updateType() {
            if (this.isRealized()) {
                const types = [
                    BootstrapDialog.TYPE_DEFAULT,
                    BootstrapDialog.TYPE_INFO,
                    BootstrapDialog.TYPE_PRIMARY,
                    BootstrapDialog.TYPE_SUCCESS,
                    BootstrapDialog.TYPE_WARNING,
                    BootstrapDialog.TYPE_DANGER
                ];
                this.getModal().classList.remove(...types);
                this.getModal().classList.add(this.getType());

                // Adjust BS5 btn-close contrast for dark vs light headers
                const closeBtn = this.getModalHeader().querySelector('.btn-close');
                if (closeBtn) {
                    const lightHeaders = [BootstrapDialog.TYPE_DEFAULT, BootstrapDialog.TYPE_WARNING];
                    closeBtn.classList.toggle('btn-close-white', !lightHeaders.includes(this.getType()));
                }
            }
            return this;
        }

        getSize() { return this.options.size; }
        setSize(size) {
            this.options.size = size;
            this.updateSize();
            return this;
        }

        updateSize() {
            if (this.isRealized()) {
                const modal = this.getModal();
                const dialogEl = this.getModalDialog();

                modal.classList.remove(
                    BootstrapDialog.SIZE_NORMAL,
                    BootstrapDialog.SIZE_SMALL,
                    BootstrapDialog.SIZE_WIDE,
                    BootstrapDialog.SIZE_LARGE
                );
                modal.classList.add(this.getSize());

                dialogEl.classList.remove('modal-sm', 'modal-lg', 'modal-xl');
                if (this.getSize() === BootstrapDialog.SIZE_SMALL) {
                    dialogEl.classList.add('modal-sm');
                } else if (this.getSize() === BootstrapDialog.SIZE_WIDE) {
                    dialogEl.classList.add('modal-lg');
                } else if (this.getSize() === BootstrapDialog.SIZE_LARGE) {
                    dialogEl.classList.add('modal-xl');
                }

                // Update button sizes unless explicitly overridden
                const buttonSizes = ['btn-lg', 'btn-sm'];
                this.options.buttons.forEach(button => {
                    const $button = this.getButton(button.id);
                    if (!$button) return;
                    let sizeClassSpecified = false;
                    if (typeof button.cssClass === 'string') {
                        sizeClassSpecified = button.cssClass.split(' ').some(cls => buttonSizes.includes(cls));
                    }
                    if (!sizeClassSpecified) {
                        $button.classList.remove(...buttonSizes);
                        const btnSize = this.getButtonSize();
                        if (btnSize) $button.classList.add(btnSize);
                    }
                });
            }
            return this;
        }

        getCssClass() { return this.options.cssClass; }
        setCssClass(cssClass) { this.options.cssClass = cssClass; return this; }

        getTitle() { return this.options.title; }
        setTitle(title) {
            this.options.title = title;
            this.updateTitle();
            return this;
        }

        updateTitle() {
            if (this.isRealized()) {
                const title = this.getTitle() !== null
                    ? this.createDynamicContent(this.getTitle())
                    : this.getDefaultText();
                const titleEl = this.getModalHeader().querySelector('.' + this.getNamespace('title'));
                titleEl.innerHTML = '';
                appendContent(titleEl, title);
                titleEl.id = `${this.getId()}_title`;
            }
            return this;
        }

        getMessage() { return this.options.message; }
        setMessage(message) {
            this.options.message = message;
            this.updateMessage();
            return this;
        }

        updateMessage() {
            if (this.isRealized()) {
                const message = this.createDynamicContent(this.getMessage());
                const msgEl = this.getModalBody().querySelector('.' + this.getNamespace('message'));
                msgEl.innerHTML = '';
                appendContent(msgEl, message);
            }
            return this;
        }

        isClosable() { return this.options.closable; }
        setClosable(closable) {
            this.options.closable = closable;
            this.updateClosable();
            return this;
        }

        setCloseByBackdrop(closeByBackdrop) { this.options.closeByBackdrop = closeByBackdrop; return this; }
        canCloseByBackdrop() { return this.options.closeByBackdrop; }

        setCloseByKeyboard(closeByKeyboard) { this.options.closeByKeyboard = closeByKeyboard; return this; }
        canCloseByKeyboard() { return this.options.closeByKeyboard; }

        isAnimate() { return this.options.animate; }
        setAnimate(animate) { this.options.animate = animate; return this; }

        updateAnimate() {
            if (this.isRealized()) {
                this.getModal().classList.toggle('fade', this.isAnimate());
            }
            return this;
        }

        getSpinicon() { return this.options.spinicon; }
        setSpinicon(spinicon) { this.options.spinicon = spinicon; return this; }

        addButton(button) { this.options.buttons.push(button); return this; }
        addButtons(buttons) {
            buttons.forEach(button => this.addButton(button));
            return this;
        }
        getButtons() { return this.options.buttons; }
        setButtons(buttons) {
            this.options.buttons = buttons;
            this.updateButtons();
            return this;
        }

        getButton(id) {
            return this.indexedButtons[id] || null;
        }

        getButtonSize() {
            return BootstrapDialog.BUTTON_SIZES[this.getSize()] || '';
        }

        updateButtons() {
            if (this.isRealized()) {
                const footer = this.getModalFooter();
                if (this.getButtons().length === 0) {
                    footer.style.display = 'none';
                } else {
                    footer.style.display = '';
                    const footerInner = footer.querySelector('.' + this.getNamespace('footer'));
                    footerInner.innerHTML = '';
                    footerInner.appendChild(this.createFooterButtons());
                }
            }
            return this;
        }

        isAutodestroy() { return this.options.autodestroy; }
        setAutodestroy(autodestroy) { this.options.autodestroy = autodestroy; }

        getDescription() { return this.options.description; }
        setDescription(description) { this.options.description = description; return this; }

        setTabindex(tabindex) { this.options.tabindex = tabindex; return this; }
        getTabindex() { return this.options.tabindex; }

        updateTabindex() {
            if (this.isRealized()) {
                this.getModal().setAttribute('tabindex', this.getTabindex());
            }
            return this;
        }

        getDefaultText() { return BootstrapDialog.DEFAULT_TEXTS[this.getType()]; }
        getNamespace(name) { return `${BootstrapDialog.NAMESPACE}-${name}`; }

        createHeaderContent() {
            const container = createEl('div', `${this.getNamespace('header')} d-flex align-items-center justify-content-between w-100`);
            container.appendChild(this.createTitleContent());
            container.appendChild(this.createCloseButton());
            return container;
        }

        createTitleContent() {
            return createEl('h5', `${this.getNamespace('title')} modal-title mb-0`);
        }

        createCloseButton() {
            const container = createEl('div', this.getNamespace('close-button'));
            let btn;

            if (this.options.closeIcon) {
                btn = createEl('button', 'btn-close-custom', {
                    type: 'button',
                    'aria-label': 'Close'
                });
                appendContent(btn, this.options.closeIcon);
            } else {
                btn = createEl('button', 'btn-close', {
                    type: 'button',
                    'aria-label': 'Close'
                });
            }

            container.appendChild(btn);
            container.addEventListener('click', () => this.close());
            return container;
        }

        createBodyContent() {
            const container = createEl('div', this.getNamespace('body'));
            container.appendChild(this.createMessageContent());
            return container;
        }

        createMessageContent() {
            return createEl('div', this.getNamespace('message'));
        }

        createFooterContent() {
            return createEl('div', `${this.getNamespace('footer')} w-100`);
        }

        createFooterButtons() {
            const container = createEl('div', `${this.getNamespace('footer-buttons')} d-flex justify-content-end gap-2`);
            this.indexedButtons = {};

            this.options.buttons.forEach(button => {
                if (!button.id) {
                    button.id = BootstrapDialog.newGuid();
                }
                const $button = this.createButton(button);
                this.indexedButtons[button.id] = $button;
                container.appendChild($button);
            });

            return container;
        }

        createButton(button) {
            const $button = createEl('button', 'btn', {
                id: button.id,
                type: 'button'
            });
            buttonDataMap.set($button, button);

            // Icon
            if (typeof button.icon === 'string' && button.icon.trim() !== '') {
                $button.appendChild(this.createButtonIcon(button.icon));
            }

            // Label
            if (button.label !== undefined) {
                appendContent($button, button.label);
            }

            // Title
            if (button.title !== undefined) {
                $button.setAttribute('title', button.title);
            }

            // CSS Class (BS5 uses btn-secondary instead of btn-default)
            if (typeof button.cssClass === 'string' && button.cssClass.trim() !== '') {
                $button.classList.add(...button.cssClass.trim().split(/\s+/));
            } else {
                $button.classList.add('btn-secondary');
            }

            // Data attributes
            if (isPlainObject(button.data)) {
                for (const [key, value] of Object.entries(button.data)) {
                    $button.setAttribute(`data-${key}`, value);
                }
            }

            // Hotkey
            if (button.hotkey !== undefined) {
                this.registeredButtonHotkeys[button.hotkey] = $button;
            }

            // Click handler
            $button.addEventListener('click', (event) => {
                const btnObj = buttonDataMap.get($button);
                if (btnObj.autospin) {
                    $button.toggleSpin(true);
                }
                if (typeof btnObj.action === 'function') {
                    return btnObj.action.call($button, this, event);
                }
            });

            this.enhanceButton($button);

            if (button.enabled !== undefined) {
                $button.toggleEnable(button.enabled);
            }

            return $button;
        }

        enhanceButton($button) {
            $button.dialog = this;

            $button.toggleEnable = function (enable) {
                const shouldEnable = enable !== undefined ? Boolean(enable) : this.disabled;
                this.disabled = !shouldEnable;
                this.classList.toggle('disabled', !shouldEnable);
                return this;
            };
            $button.enable = function () { return this.toggleEnable(true); };
            $button.disable = function () { return this.toggleEnable(false); };

            $button.toggleSpin = function (spin) {
                const dialog = this.dialog;
                const iconEl = this.querySelector('.' + dialog.getNamespace('button-icon') + ':not(.icon-spin)');
                const existingSpinner = this.querySelector('.icon-spin');
                const shouldSpin = spin !== undefined ? Boolean(spin) : !existingSpinner;

                if (shouldSpin) {
                    if (iconEl) iconEl.style.display = 'none';
                    if (!existingSpinner) {
                        const spinner = dialog.createButtonIcon(dialog.getSpinicon());
                        spinner.classList.add('icon-spin');
                        this.prepend(spinner);
                    }
                } else {
                    if (iconEl) iconEl.style.display = '';
                    if (existingSpinner) existingSpinner.remove();
                }
                return this;
            };
            $button.spin = function () { return this.toggleSpin(true); };
            $button.stopSpin = function () { return this.toggleSpin(false); };

            return this;
        }

        createButtonIcon(icon) {
            return createEl('span', `${this.getNamespace('button-icon')} ${icon}`);
        }

        enableButtons(enable) {
            Object.values(this.indexedButtons).forEach($button => $button.toggleEnable(enable));
            return this;
        }

        updateClosable() {
            if (this.isRealized()) {
                const closeContainer = this.getModalHeader().querySelector('.' + this.getNamespace('close-button'));
                if (closeContainer) {
                    closeContainer.style.display = this.isClosable() ? '' : 'none';
                }
            }
            return this;
        }

        onShow(onshow) { this.options.onshow = onshow; return this; }
        onShown(onshown) { this.options.onshown = onshown; return this; }
        onHide(onhide) { this.options.onhide = onhide; return this; }
        onHidden(onhidden) { this.options.onhidden = onhidden; return this; }

        isRealized() { return this.realized; }
        setRealized(realized) { this.realized = realized; return this; }

        isOpened() { return this.opened; }
        setOpened(opened) { this.opened = opened; return this; }

        handleModalEvents() {
            const modalEl = this.getModal();

            modalEl.addEventListener('show.bs.modal', (event) => {
                if (event.target !== modalEl) return;
                this.setOpened(true);
                if (typeof this.options.onshow === 'function') {
                    const openIt = this.options.onshow(this);
                    if (openIt === false) {
                        this.setOpened(false);
                        event.preventDefault();
                    }
                }
            });

            modalEl.addEventListener('shown.bs.modal', (event) => {
                if (event.target !== modalEl) return;
                if (typeof this.options.onshown === 'function') {
                    this.options.onshown(this);
                }
            });

            modalEl.addEventListener('hide.bs.modal', (event) => {
                if (event.target !== modalEl) return;
                this.setOpened(false);
                if (typeof this.options.onhide === 'function') {
                    const hideIt = this.options.onhide(this);
                    if (hideIt === false) {
                        this.setOpened(true);
                        event.preventDefault();
                    }
                }
            });

            modalEl.addEventListener('hidden.bs.modal', (event) => {
                if (event.target !== modalEl) return;
                if (typeof this.options.onhidden === 'function') {
                    this.options.onhidden(this);
                }
                if (this.isAutodestroy()) {
                    this.setRealized(false);
                    delete BootstrapDialog.dialogs[this.getId()];
                    if (this.bsModal) {
                        this.bsModal.dispose();
                    }
                    modalEl.remove();
                }
                BootstrapDialog.moveFocus();

                // Ensure body scroll lock stays active if another BS5 modal is still open
                if (document.querySelector('.modal.show')) {
                    document.body.classList.add('modal-open');
                    document.body.style.overflow = 'hidden';
                }
            });

            // Custom backdrop click (BS5 clicks directly on the .modal container outside .modal-dialog)
            this.handleModalBackdropEvent();

            // Keyboard ESC & Button Hotkeys
            modalEl.addEventListener('keyup', (event) => {
                const keyCode = event.which || event.keyCode;
                if (keyCode === 27 && this.isClosable() && this.canCloseByKeyboard()) {
                    this.close();
                    return;
                }
                const $button = this.registeredButtonHotkeys[keyCode];
                if ($button && !$button.disabled && document.activeElement !== $button) {
                    $button.focus();
                    $button.click();
                }
            });

            return this;
        }

        handleModalBackdropEvent() {
            const modalEl = this.getModal();
            modalEl.addEventListener('click', (event) => {
                if (event.target === modalEl && this.isClosable() && this.canCloseByBackdrop()) {
                    this.close();
                }
            });
            return this;
        }

        makeModalDraggable() {
            if (!this.options.draggable) return this;

            const header = this.getModalHeader();
            const dialogEl = this.getModalDialog();
            header.classList.add(this.getNamespace('draggable'));

            const onMouseMove = (event) => {
                if (!this.draggableData.isMouseDown) return;
                const dx = this.draggableData.offsetX + (event.clientX - this.draggableData.startX);
                const dy = this.draggableData.offsetY + (event.clientY - this.draggableData.startY);
                dialogEl.style.transform = `translate(${dx}px, ${dy}px)`;
            };

            const onMouseUp = (event) => {
                if (!this.draggableData.isMouseDown) return;
                this.draggableData.offsetX += (event.clientX - this.draggableData.startX);
                this.draggableData.offsetY += (event.clientY - this.draggableData.startY);
                this.draggableData.isMouseDown = false;
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            header.addEventListener('mousedown', (event) => {
                if (event.target.closest('button')) return;
                this.draggableData.isMouseDown = true;
                this.draggableData.startX = event.clientX;
                this.draggableData.startY = event.clientY;
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            });

            return this;
        }

        updateZIndex() {
            const openedDialogs = Object.values(BootstrapDialog.dialogs)
                .filter(d => d.isRealized() && d.isOpened());

            if (openedDialogs.length > 1) {
                const zIndexBackdrop = 1050;
                const zIndexModal = 1055;
                const index = openedDialogs.indexOf(this);
                if (index > 0) {
                    this.getModal().style.zIndex = zIndexModal + index * 20;
                    const backdrops = document.querySelectorAll('.modal-backdrop');
                    const latestBackdrop = backdrops[backdrops.length - 1];
                    if (latestBackdrop) {
                        latestBackdrop.style.zIndex = zIndexBackdrop + index * 20;
                    }
                }
            }
            return this;
        }

        realize() {
            this.initModalStuff();
            const modalEl = this.getModal();
            modalEl.classList.add(BootstrapDialog.NAMESPACE);
            if (this.getCssClass()) {
                modalEl.classList.add(...this.getCssClass().trim().split(/\s+/));
            }

            this.updateSize();
            if (this.getDescription()) {
                modalEl.setAttribute('aria-describedby', this.getDescription());
            }

            this.getModalFooter().appendChild(this.createFooterContent());
            this.getModalHeader().appendChild(this.createHeaderContent());
            this.getModalBody().appendChild(this.createBodyContent());

            document.body.appendChild(modalEl);

            const ModalClass = (bootstrap && bootstrap.Modal) || (window.bootstrap && window.bootstrap.Modal);
            this.bsModal = ModalClass.getOrCreateInstance(modalEl, {
                backdrop: 'static',
                keyboard: false
            });

            this.makeModalDraggable();
            this.handleModalEvents();
            this.setRealized(true);

            this.updateButtons();
            this.updateType();
            this.updateTitle();
            this.updateMessage();
            this.updateClosable();
            this.updateAnimate();
            this.updateSize();
            this.updateTabindex();

            return this;
        }

        open() {
            if (!this.isRealized()) this.realize();
            this.bsModal.show();
            this.updateZIndex();
            return this;
        }

        close() {
            if (!this.isRealized()) this.realize();
            this.bsModal.hide();
            return this;
        }
    }

    /**
     * Constants
     */
    BootstrapDialog.NAMESPACE = 'bootstrap-dialog';
    BootstrapDialog.TYPE_DEFAULT = 'type-default';
    BootstrapDialog.TYPE_INFO = 'type-info';
    BootstrapDialog.TYPE_PRIMARY = 'type-primary';
    BootstrapDialog.TYPE_SUCCESS = 'type-success';
    BootstrapDialog.TYPE_WARNING = 'type-warning';
    BootstrapDialog.TYPE_DANGER = 'type-danger';

    BootstrapDialog.DEFAULT_TEXTS = {
        [BootstrapDialog.TYPE_DEFAULT]: 'Information',
        [BootstrapDialog.TYPE_INFO]: 'Information',
        [BootstrapDialog.TYPE_PRIMARY]: 'Information',
        [BootstrapDialog.TYPE_SUCCESS]: 'Success',
        [BootstrapDialog.TYPE_WARNING]: 'Warning',
        [BootstrapDialog.TYPE_DANGER]: 'Danger',
        OK: 'OK',
        CANCEL: 'Cancel',
        CONFIRM: 'Confirmation'
    };

    BootstrapDialog.SIZE_NORMAL = 'size-normal';
    BootstrapDialog.SIZE_SMALL = 'size-small';
    BootstrapDialog.SIZE_WIDE = 'size-wide';
    BootstrapDialog.SIZE_LARGE = 'size-large';

    BootstrapDialog.BUTTON_SIZES = {
        [BootstrapDialog.SIZE_NORMAL]: '',
        [BootstrapDialog.SIZE_SMALL]: '',
        [BootstrapDialog.SIZE_WIDE]: '',
        [BootstrapDialog.SIZE_LARGE]: 'btn-lg'
    };

    // BS5 drops Glyphicons; uses Bootstrap Icons or CSS spinner fallback
    BootstrapDialog.ICON_SPINNER = 'spinner-border spinner-border-sm';
    BootstrapDialog.BUTTONS_ORDER_CANCEL_OK = 'btns-order-cancel-ok';
    BootstrapDialog.BUTTONS_ORDER_OK_CANCEL = 'btns-order-ok-cancel';

    /**
     * Default options
     */
    BootstrapDialog.defaultOptions = {
        type: BootstrapDialog.TYPE_PRIMARY,
        size: BootstrapDialog.SIZE_NORMAL,
        cssClass: '',
        title: null,
        message: null,
        nl2br: true,
        closable: true,
        closeByBackdrop: true,
        closeByKeyboard: true,
        closeIcon: null, // Uses native BS5 .btn-close when null
        spinicon: BootstrapDialog.ICON_SPINNER,
        autodestroy: true,
        draggable: false,
        animate: true,
        description: '',
        tabindex: -1,
        btnsOrder: BootstrapDialog.BUTTONS_ORDER_CANCEL_OK
    };

    BootstrapDialog.configDefaultOptions = function (options) {
        BootstrapDialog.defaultOptions = deepExtend({}, BootstrapDialog.defaultOptions, options);
    };

    BootstrapDialog.dialogs = {};
    BootstrapDialog.openAll = function () {
        Object.values(BootstrapDialog.dialogs).forEach(dialog => dialog.open());
    };
    BootstrapDialog.closeAll = function () {
        Object.values(BootstrapDialog.dialogs).forEach(dialog => dialog.close());
    };

    BootstrapDialog.getDialog = function (id) {
        return BootstrapDialog.dialogs[id] || null;
    };
    BootstrapDialog.setDialog = function (dialog) {
        BootstrapDialog.dialogs[dialog.getId()] = dialog;
        return dialog;
    };
    BootstrapDialog.addDialog = function (dialog) {
        return BootstrapDialog.setDialog(dialog);
    };

    BootstrapDialog.moveFocus = function () {
        let lastDialogInstance = null;
        Object.values(BootstrapDialog.dialogs).forEach(dialogInstance => {
            if (dialogInstance.isRealized() && dialogInstance.isOpened()) {
                lastDialogInstance = dialogInstance;
            }
        });
        if (lastDialogInstance !== null) {
            lastDialogInstance.getModal().focus();
        }
    };

    BootstrapDialog.newGuid = function () {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    };

    /* ================================================
     * Shorthand Methods
     * ================================================ */
    BootstrapDialog.show = function (options) {
        return new BootstrapDialog(options).open();
    };

    BootstrapDialog.alert = function () {
        const defaultAlertOptions = {
            type: BootstrapDialog.TYPE_PRIMARY,
            title: null,
            message: null,
            closable: false,
            draggable: false,
            buttonLabel: BootstrapDialog.DEFAULT_TEXTS.OK,
            buttonHotkey: null,
            callback: null
        };

        const alertOptions = isPlainObject(arguments[0])
            ? deepExtend({}, defaultAlertOptions, arguments[0])
            : deepExtend({}, defaultAlertOptions, {
                message: arguments[0],
                callback: arguments[1] !== undefined ? arguments[1] : null
            });

        const dialog = new BootstrapDialog(alertOptions);
        dialog.setData('callback', alertOptions.callback);
        dialog.addButton({
            label: alertOptions.buttonLabel,
            hotkey: alertOptions.buttonHotkey,
            cssClass: 'btn-primary',
            action: function (dialog) {
                if (typeof dialog.getData('callback') === 'function' && dialog.getData('callback').call(this, true) === false) {
                    return false;
                }
                dialog.setData('btnClicked', true);
                return dialog.close();
            }
        });

        const originalOnHide = dialog.options.onhide;
        dialog.onHide(function (dialog) {
            let hideIt = true;
            if (!dialog.getData('btnClicked') && dialog.isClosable() && typeof dialog.getData('callback') === 'function') {
                hideIt = dialog.getData('callback')(false);
            }
            if (hideIt === false) return false;
            return typeof originalOnHide === 'function' ? originalOnHide(dialog) : hideIt;
        });

        return dialog.open();
    };

    BootstrapDialog.confirm = function () {
        const defaultConfirmOptions = {
            type: BootstrapDialog.TYPE_PRIMARY,
            title: null,
            message: null,
            closable: false,
            draggable: false,
            btnCancelLabel: BootstrapDialog.DEFAULT_TEXTS.CANCEL,
            btnCancelClass: 'btn-secondary',
            btnCancelHotkey: null,
            btnOKLabel: BootstrapDialog.DEFAULT_TEXTS.OK,
            btnOKClass: null,
            btnOKHotkey: null,
            btnsOrder: BootstrapDialog.defaultOptions.btnsOrder,
            callback: null
        };

        const confirmOptions = isPlainObject(arguments[0])
            ? deepExtend({}, defaultConfirmOptions, arguments[0])
            : deepExtend({}, defaultConfirmOptions, {
                message: arguments[0],
                callback: arguments[1] !== undefined ? arguments[1] : null
            });

        if (confirmOptions.btnOKClass === null) {
            confirmOptions.btnOKClass = ['btn', confirmOptions.type.split('-')[1]].join('-');
        }

        const dialog = new BootstrapDialog(confirmOptions);
        dialog.setData('callback', confirmOptions.callback);

        const buttons = [
            {
                label: confirmOptions.btnCancelLabel,
                cssClass: confirmOptions.btnCancelClass,
                hotkey: confirmOptions.btnCancelHotkey,
                action: function (dialog) {
                    if (typeof dialog.getData('callback') === 'function' && dialog.getData('callback').call(this, false) === false) {
                        return false;
                    }
                    return dialog.close();
                }
            },
            {
                label: confirmOptions.btnOKLabel,
                cssClass: confirmOptions.btnOKClass,
                hotkey: confirmOptions.btnOKHotkey,
                action: function (dialog) {
                    if (typeof dialog.getData('callback') === 'function' && dialog.getData('callback').call(this, true) === false) {
                        return false;
                    }
                    return dialog.close();
                }
            }
        ];

        if (confirmOptions.btnsOrder === BootstrapDialog.BUTTONS_ORDER_OK_CANCEL) {
            buttons.reverse();
        }
        dialog.addButtons(buttons);

        return dialog.open();
    };

    BootstrapDialog.warning = function (message) {
        return new BootstrapDialog({
            type: BootstrapDialog.TYPE_WARNING,
            message: message
        }).open();
    };

    BootstrapDialog.danger = function (message) {
        return new BootstrapDialog({
            type: BootstrapDialog.TYPE_DANGER,
            message: message
        }).open();
    };

    BootstrapDialog.success = function (message) {
        return new BootstrapDialog({
            type: BootstrapDialog.TYPE_SUCCESS,
            message: message
        }).open();
    };

    return BootstrapDialog;
}));
