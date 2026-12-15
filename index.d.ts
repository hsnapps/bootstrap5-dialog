export interface DialogButton {
  id?: string;
  label?: string | Node;
  icon?: string;
  cssClass?: string;
  title?: string;
  hotkey?: number;
  enabled?: boolean;
  autospin?: boolean;
  data?: Record<string, string | number | boolean>;
  action?: (this: DialogButtonElement, dialog: BootstrapDialog, event: MouseEvent) => any;
}

export interface DialogButtonElement extends HTMLButtonElement {
  dialog: BootstrapDialog;
  toggleEnable(enable?: boolean): this;
  enable(): this;
  disable(): this;
  toggleSpin(spin?: boolean): this;
  spin(): this;
  stopSpin(): this;
}

export interface DialogOptions {
  id?: string;
  type?: string;
  size?: string;
  cssClass?: string;
  title?: string | Node | ((dialog: BootstrapDialog) => string | Node) | null;
  message?: string | Node | ((dialog: BootstrapDialog) => string | Node) | null;
  nl2br?: boolean;
  closable?: boolean;
  closeByBackdrop?: boolean;
  closeByKeyboard?: boolean;
  closeIcon?: string | Node | null;
  spinicon?: string;
  autodestroy?: boolean;
  draggable?: boolean;
  animate?: boolean;
  description?: string;
  tabindex?: number;
  btnsOrder?: string;
  buttons?: DialogButton[];
  data?: Record<string, any>;
  onshow?: ((dialog: BootstrapDialog) => boolean | void) | null;
  onshown?: ((dialog: BootstrapDialog) => void) | null;
  onhide?: ((dialog: BootstrapDialog) => boolean | void) | null;
  onhidden?: ((dialog: BootstrapDialog) => void) | null;
}

export default class BootstrapDialog {
  static readonly NAMESPACE: string;
  static readonly TYPE_DEFAULT: string;
  static readonly TYPE_INFO: string;
  static readonly TYPE_PRIMARY: string;
  static readonly TYPE_SUCCESS: string;
  static readonly TYPE_WARNING: string;
  static readonly TYPE_DANGER: string;
  static readonly SIZE_NORMAL: string;
  static readonly SIZE_SMALL: string;
  static readonly SIZE_WIDE: string;
  static readonly SIZE_LARGE: string;
  static readonly BUTTONS_ORDER_CANCEL_OK: string;
  static readonly BUTTONS_ORDER_OK_CANCEL: string;

  constructor(options?: DialogOptions);

  open(): this;
  close(): this;
  getId(): string;
  setId(id: string): this;
  getTitle(): DialogOptions['title'];
  setTitle(title: DialogOptions['title']): this;
  getMessage(): DialogOptions['message'];
  setMessage(message: DialogOptions['message']): this;
  getType(): string;
  setType(type: string): this;
  getSize(): string;
  setSize(size: string): this;
  getButton(id: string): DialogButtonElement | null;
  enableButtons(enable: boolean): this;
  setClosable(closable: boolean): this;
  isClosable(): boolean;
  getData(key: string): any;
  setData(key: string, value: any): this;

  static show(options: DialogOptions): BootstrapDialog;
  static alert(message: string | DialogOptions, callback?: (result: boolean) => any): BootstrapDialog;
  static confirm(message: string | DialogOptions, callback?: (result: boolean) => any): BootstrapDialog;
  static warning(message: string): BootstrapDialog;
  static danger(message: string): BootstrapDialog;
  static success(message: string): BootstrapDialog;
  static getDialog(id: string): BootstrapDialog | null;
  static openAll(): void;
  static closeAll(): void;
  static configDefaultOptions(options: DialogOptions): void;
}
