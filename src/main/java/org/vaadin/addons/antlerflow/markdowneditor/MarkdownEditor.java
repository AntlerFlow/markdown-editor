package org.vaadin.addons.antlerflow.markdowneditor;

import com.vaadin.flow.component.*;
import com.vaadin.flow.component.dependency.JsModule;
import com.vaadin.flow.component.dependency.NpmPackage;

import java.util.Objects;

@Tag("af-markdown-editor")
@JsModule("./antlerflow/markdowneditor/af-markdown-editor.ts")
@NpmPackage(value = "@toast-ui/editor", version = "^3.2.2")
public class MarkdownEditor
        extends AbstractSinglePropertyField<
        MarkdownEditor, String> implements HasStyle, HasSize {

    public MarkdownEditor(String label) {
        this();
        setLabel(label);
    }

    public MarkdownEditor() {
        super("value", "", false);
        setPreviewStyle(PreviewStyle.VERTICAL);
    }

    @Override
    @Synchronize(property = "value", value = "value-changed")
    public String getValue() {
        return Objects.requireNonNullElse(super.getValue(), "");
    }

    @Override
    public void setValue(String value) {
        super.setValue(Objects.requireNonNullElse(value, ""));
    }

    public void clear() {
        setValue("");
    }

    public void setPreviewStyle(PreviewStyle previewStyle) {
        PreviewStyle normalizedStyle = Objects.requireNonNullElse(previewStyle, PreviewStyle.VERTICAL);
        getElement().setProperty("previewStyle", normalizedStyle.getValue());
    }

    public PreviewStyle getPreviewStyle() {
        String previewStyle = Objects.requireNonNullElse(getElement().getProperty("previewStyle"), "vertical");
        return PreviewStyle.fromValue(previewStyle);
    }

    public void setPlaceholder(String placeholder) {
        String normalizedPlaceholder = Objects.requireNonNullElse(placeholder, "");
        getElement().setProperty("placeholder", normalizedPlaceholder);
    }

    public String getPlaceholder() {
        return Objects.requireNonNullElse(getElement().getProperty("placeholder"), "");
    }

    public void setLabel(String label) {
        getElement().setProperty("label", Objects.requireNonNullElse(label, ""));
    }

    public String getLabel() {
        return Objects.requireNonNullElse(getElement().getProperty("label"), "");
    }

    public void setMaxLength(int maxLength) {
        getElement().setProperty("maxLength", Math.max(0, maxLength));
    }

    public int getMaxLength() {
        String maxLengthProperty = getElement().getProperty("maxLength");
        try {
            return Integer.parseInt(maxLengthProperty);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public void setUsePrefersColorSchemeFallback(boolean usePrefersColorSchemeFallback) {
        getElement().setProperty("usePrefersColorSchemeFallback", usePrefersColorSchemeFallback);
    }

    public boolean isUsePrefersColorSchemeFallback() {
        return getElement().getProperty("usePrefersColorSchemeFallback", false);
    }

    public void setLanguage(String language) {
        getElement().setProperty("language", language);
    }

    public String getLanguage() {
        return getElement().getProperty("language", "en");
    }

    public void setAutoFocus(boolean autofocus) {
        getElement().setProperty("autofocus", autofocus);
    }

    public boolean isAutoFocus() {
        return getElement().getProperty("autofocus", false);
    }
}
