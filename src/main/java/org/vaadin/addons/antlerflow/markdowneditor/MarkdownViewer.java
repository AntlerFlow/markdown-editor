package org.vaadin.addons.antlerflow.markdowneditor;

import com.vaadin.flow.component.*;
import com.vaadin.flow.component.dependency.JsModule;
import com.vaadin.flow.component.dependency.NpmPackage;

import java.util.Objects;

@Tag("af-markdown-viewer")
@JsModule("./antlerflow/markdowneditor/af-markdown-viewer.ts")
@NpmPackage(value = "@toast-ui/editor", version = "^3.2.2")
public class MarkdownViewer extends AbstractSinglePropertyField<MarkdownViewer, String> implements HasStyle, HasSize {

    public MarkdownViewer(String label) {
        this();
        setLabel(label);
    }

    public MarkdownViewer() {
        super("value", "", false);
    }

    @Override
    @Synchronize(property = "value", value = "content-rendered")
    public String getValue() {
        return Objects.requireNonNullElse(super.getValue(), "");
    }

    @Override
    public void setValue(String value) {
        super.setValue(Objects.requireNonNullElse(value, ""));
    }

    public void setLabel(String label) {
        getElement().setProperty("label", Objects.requireNonNullElse(label, ""));
    }

    public String getLabel() {
        return Objects.requireNonNullElse(getElement().getProperty("label"), "");
    }

    public void setUsePrefersColorSchemeFallback(boolean usePrefersColorSchemeFallback) {
        getElement().setProperty("usePrefersColorSchemeFallback", usePrefersColorSchemeFallback);
    }

    public boolean isUsePrefersColorSchemeFallback() {
        return getElement().getProperty("usePrefersColorSchemeFallback", true);
    }
}

