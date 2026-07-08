package org.vaadin.addons.antlerflow.markdowneditor;

public enum PreviewStyle {
    VERTICAL("vertical"), TAB("tab");
    private final String value;

    PreviewStyle(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static PreviewStyle fromValue(String previewStyle) {
        for (PreviewStyle style : PreviewStyle.values()) {
            if (style.getValue().equalsIgnoreCase(previewStyle)) {
                return style;
            }
        }
        return null;
    }
}
