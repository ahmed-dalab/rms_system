/** Both the fixed sidebar and its sibling column use the same measurements. */
const expanded = "[--nav-width:16rem]";
const collapsed = "[--nav-width:4.5rem]";
export const APP_SIDEBAR_WIDTH_EXPANDED_CLASS = `${expanded} w-(--nav-width)`;
export const APP_SIDEBAR_WIDTH_COLLAPSED_CLASS = `${collapsed} w-(--nav-width)`;
export const APP_MAIN_OFFSET_EXPANDED_CLASS = `${expanded} md:pl-(--nav-width)`;
export const APP_MAIN_OFFSET_COLLAPSED_CLASS = `${collapsed} md:pl-(--nav-width)`;
/** @deprecated Use expanded class + sidebar collapse context */
export const APP_SIDEBAR_WIDTH_CLASS = APP_SIDEBAR_WIDTH_EXPANDED_CLASS;

export const APP_MAIN_PADDING_CLASS = "px-4 py-6 md:px-8 md:py-8";

/** Content area behind cards (subtle gradient) */
export const APP_SHELL_MAIN_CLASS = "app-shell-main";