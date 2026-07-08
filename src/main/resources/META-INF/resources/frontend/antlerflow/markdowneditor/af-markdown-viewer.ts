import {LitElement, html, PropertyValues} from 'lit';
import {customElement, property} from 'lit/decorators.js';
// @ts-ignore Toast UI CSS side-effect import is valid at runtime but not resolved by TS through package exports.
import '@toast-ui/editor/dist/toastui-editor-viewer.css';
// @ts-ignore Toast UI CSS side-effect import is valid at runtime but not resolved by TS through package exports.
import '@toast-ui/editor/dist/theme/toastui-editor-dark.css';
// @ts-ignore Toast UI ships types, but TS cannot resolve them here because of the package export map.
import Editor from '@toast-ui/editor';

@customElement('af-markdown-viewer')
export class AfMarkdownViewer extends LitElement {

    @property()
    value = '';

    @property()
    label = '';

    @property({type: Boolean})
    usePrefersColorSchemeFallback = false;

    private viewer?: Editor;

    private mutationObserver?: MutationObserver;

    private currentTheme = 'light';

    createRenderRoot() {
        return this;
    }

    render() {
        return html`
            ${this.label ? html`<label class="af-editor-label">${this.label}</label>` : ''}
            <div id="viewer"></div>
        `;
    }

    firstUpdated() {
        const theme = this.getGlobalTheme();
        this.mountViewer(this.value, theme);
        this.setupGlobalThemeObserver();
    }

    protected updated(changedProperties: PropertyValues<this>) {
        if (changedProperties.has('usePrefersColorSchemeFallback') && this.viewer) {
            const globalTheme = this.getGlobalTheme();
            if (globalTheme === this.currentTheme) {
                this.normalizeToastUiThemeClass(globalTheme);
                this.applyThemeClass(globalTheme);
            } else {
                this.recreateViewer(globalTheme);
            }
            return;
        }

        if (!changedProperties.has('value') || !this.viewer) {
            return;
        }

        const normalizedValue = this.value ?? '';
        if (normalizedValue === changedProperties.get('value')) {
            this.notifyContentRendered();
            return;
        }

        this.viewer.setMarkdown(normalizedValue);
        this.notifyContentRendered();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this.viewer?.destroy();
        this.viewer = undefined;
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
        }
    }

    private setupGlobalThemeObserver() {
        // Watch for global theme changes on document element
        this.mutationObserver = new MutationObserver(() => {
            const globalTheme = this.getGlobalTheme();

            if (globalTheme === this.currentTheme) {
                this.normalizeToastUiThemeClass(globalTheme);
                this.applyThemeClass(globalTheme);
                return;
            }

            this.recreateViewer(globalTheme);
        });

        this.mutationObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['theme', 'class'],
            attributeOldValue: false
        });
    }

    private applyThemeClass(theme: string) {
        const viewerContainer = this.getContainer();
        if (!viewerContainer) {
            return;
        }

        // Remove existing theme classes
        viewerContainer.classList.remove('af-viewer-dark', 'af-viewer-light');

        // Apply new theme class
        if (theme === 'dark') {
            viewerContainer.classList.add('af-viewer-dark');
        } else {
            viewerContainer.classList.add('af-viewer-light');
        }
    }

    private getGlobalTheme(): string {
        const theme = document.documentElement.getAttribute('theme');
        if (theme === 'dark' || theme === 'light') {
            return theme;
        }

        // Check for theme in class name (Vaadin sometimes uses light-theme, dark-theme classes)
        if (document.documentElement.classList.contains('dark-theme')) {
            return 'dark';
        }
        if (document.documentElement.classList.contains('light-theme')) {
            return 'light';
        }

        // Optional fallback when no explicit app theme is present.
        if (this.usePrefersColorSchemeFallback
            && window.matchMedia
            && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }

        return 'light';
    }

    private mountViewer(markdown: string, theme: string) {
        const container = this.getContainer();
        if (!container) {
            return;
        }

        const normalizedValue = markdown ?? '';
        container.innerHTML = '';
        this.value = normalizedValue;

        this.viewer = Editor.factory({
            el: container,
            initialValue: normalizedValue,
            viewer: true,
            theme: theme
        });

        this.currentTheme = theme;
        this.normalizeToastUiThemeClass(theme);
        this.applyThemeClass(theme);
        this.notifyContentRendered();
    }

    private recreateViewer(theme: string) {
        const currentValue = this.value ?? '';
        const container = this.getContainer();

        this.viewer?.destroy();
        this.viewer = undefined;

        if (!container) {
            return;
        }

        // Force a clean mount point before recreating the viewer instance.
        container.innerHTML = '';
        this.mountViewer(currentValue, theme);
    }

    private notifyContentRendered() {
        this.dispatchEvent(
            new CustomEvent('content-rendered', {
                detail: {
                    value: this.value
                },
                bubbles: true,
                composed: true
            })
        );
    }

    private normalizeToastUiThemeClass(theme: string) {
        const viewerRoot = this.getContainer() as HTMLElement | null;
        if (!viewerRoot) {
            return;
        }

        viewerRoot.classList.remove('toastui-editor-dark', 'toastui-editor-light');
        viewerRoot.classList.add(theme === 'dark' ? 'toastui-editor-dark' : 'toastui-editor-light');
    }

    private getContainer() {
        return this.renderRoot.querySelector('#viewer') as HTMLElement | null;
    }
}

