import { Platform } from 'obsidian';

export const canUseStreaming = (): boolean => {
	return Platform.isDesktopApp;
};

export const isMobile = (): boolean => {
	return !Platform.isDesktopApp;
};
