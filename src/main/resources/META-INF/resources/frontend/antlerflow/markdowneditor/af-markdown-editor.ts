import {LitElement, html, PropertyValues} from 'lit';
import {customElement, property} from 'lit/decorators.js';
// @ts-ignore Toast UI CSS side-effect import is valid at runtime but not resolved by TS through package exports.
import '@toast-ui/editor/dist/toastui-editor.css';
// @ts-ignore Toast UI CSS side-effect import is valid at runtime but not resolved by TS through package exports.
import '@toast-ui/editor/dist/theme/toastui-editor-dark.css';
// @ts-ignore Toast UI ships types, but TS cannot resolve them here because of the package export map.
import Editor from '@toast-ui/editor';
import '@toast-ui/editor/dist/i18n/en-us';
import '@toast-ui/editor/dist/i18n/es-es';
import '@toast-ui/editor/dist/i18n/fr-fr';
import '@toast-ui/editor/dist/i18n/zh-cn';
import '@toast-ui/editor/dist/i18n/ar';

@customElement('af-markdown-editor')
export class AfMarkdownEditor extends LitElement {

    @property()
    value = '';

    @property()
    previewStyle: 'vertical' | 'tab' = 'vertical';

    @property()
    placeholder = '';

    @property()
    label = '';

    @property()
    maxLength = 0;

    @property({type: String})
    language = 'en';

    @property({type: Boolean})
    autofocus = false;

    @property({type: Boolean})
    usePrefersColorSchemeFallback = false;

    private editor?: Editor;

    private suppressValueChangeEvent = false;

    private mutationObserver?: MutationObserver;

    private currentTheme = 'light';


    createRenderRoot() {
        return this;
    }


    render() {
        return html`
            ${this.label ? html`<label class="af-editor-label">${this.label}</label>` : ''}
            <div id="editor"></div>
        `;
    }

    firstUpdated() {
        const theme = this.getGlobalTheme();

        this.mountEditor(this.value, theme);
        this.setupGlobalThemeObserver();
    }

    protected updated(changedProperties: PropertyValues<this>) {
        if (changedProperties.has('usePrefersColorSchemeFallback') && this.editor) {
            const globalTheme = this.getGlobalTheme();
            if (globalTheme === this.currentTheme) {
                this.applyThemeClass(globalTheme);
            } else {
                this.recreateEditor(globalTheme);
            }
            return;
        }

        if ((changedProperties.has('autofocus') ||
            changedProperties.has('previewStyle')
            || changedProperties.has('placeholder')
            || changedProperties.has('maxLength')
            || changedProperties.has('language')) && this.editor) {
            this.recreateEditor(this.currentTheme, this.autofocus);
            return;
        }

        if (!changedProperties.has('value') || !this.editor) {
            return;
        }

        const currentValue = this.editor.getMarkdown();
        if (currentValue === this.value) {
            return;
        }

        // Enforce max length on incoming value
        let valueToSet = this.value;
        if (this.maxLength > 0 && valueToSet.length > this.maxLength) {
            valueToSet = valueToSet.substring(0, this.maxLength);
        }

        // Prevent server-driven value updates from echoing as a user change event.
        this.suppressValueChangeEvent = true;
        this.editor.setMarkdown(valueToSet);
        this.suppressValueChangeEvent = false;
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this.editor?.destroy();
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
        }
    }

    private setupGlobalThemeObserver() {
        // Watch for global theme changes on document element
        this.mutationObserver = new MutationObserver(() => {
            const globalTheme = this.getGlobalTheme();
            if (globalTheme === this.currentTheme) {
                this.applyThemeClass(globalTheme);
                return;
            }

            this.recreateEditor(globalTheme);
        });

        this.mutationObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['theme', 'class'],
            attributeOldValue: false
        });
    }

    private applyThemeClass(theme: string) {
        const editorContainer = this.getContainer();
        if (!editorContainer) {
            return;
        }

        editorContainer.classList.remove('af-editor-dark', 'af-editor-light');

        if (theme === 'dark') {
            editorContainer.classList.add('af-editor-dark');
        } else {
            editorContainer.classList.add('af-editor-light');
        }
    }

    private mountEditor(markdown: string, theme: string, autofocus: boolean = this.autofocus) {
        const container = this.getContainer();
        if (!container) {
            return;
        }

        const normalizedValue = markdown ?? '';
        const normalizedLanguage = this.language?.trim() ? this.language.trim() : 'en-us';
        container.innerHTML = '';

        this.editor = new Editor({
            el: container,
            initialValue: normalizedValue,
            previewStyle: this.previewStyle,
            initialEditType: 'markdown',
            placeholder: this.placeholder,
            theme,
            autofocus,
            language: normalizedLanguage
        });

        this.currentTheme = theme;
        let markdownValue = this.editor.getMarkdown();

        // Enforce max length on initial value
        if (this.maxLength > 0 && markdownValue.length > this.maxLength) {
            markdownValue = markdownValue.substring(0, this.maxLength);
            this.editor.setMarkdown(markdownValue);
        }

        this.value = markdownValue;
        this.applyThemeClass(theme);

        this.editor.on('change', () => {
            if (this.suppressValueChangeEvent) {
                return;
            }

            let newValue = this.editor!.getMarkdown();

            // Enforce max length if set
            if (this.maxLength > 0 && newValue.length > this.maxLength) {
                newValue = newValue.substring(0, this.maxLength);
                this.suppressValueChangeEvent = true;
                this.editor!.setMarkdown(newValue);
                this.suppressValueChangeEvent = false;
            }

            this.value = newValue;

            this.dispatchEvent(
                new CustomEvent('value-changed', {
                    detail: {value: this.value},
                    bubbles: true,
                    composed: true
                })
            );
        });
    }

    private recreateEditor(theme: string, autofocus = false) {
        let currentValue = this.editor?.getMarkdown() ?? this.value;

        // Enforce max length before recreating
        if (this.maxLength > 0 && currentValue.length > this.maxLength) {
            currentValue = currentValue.substring(0, this.maxLength);
        }

        this.editor?.destroy();
        this.editor = undefined;
        this.mountEditor(currentValue, theme, autofocus);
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

    private getContainer() {
        return this.renderRoot.querySelector('#editor') as HTMLElement | null;
    }
}
