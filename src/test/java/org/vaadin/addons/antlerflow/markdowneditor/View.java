package org.vaadin.addons.antlerflow.markdowneditor;

import com.vaadin.flow.component.button.Button;
import com.vaadin.flow.component.html.H2;
import com.vaadin.flow.component.orderedlayout.HorizontalLayout;
import com.vaadin.flow.component.orderedlayout.VerticalLayout;
import com.vaadin.flow.router.Route;
import com.vaadin.flow.signals.Signal;
import com.vaadin.flow.signals.local.ValueSignal;

@Route("")
public class View extends VerticalLayout {
    private final ValueSignal<String> valueSignal = new ValueSignal<>("");
    private String currentTheme = "dark";

    public View() {
        // Theme control panel
        HorizontalLayout themeControl = createThemeControl();

        // Editor
        MarkdownEditor editor = new MarkdownEditor("Markdown Editor");
        editor.setWidthFull();
        editor.setPreviewStyle(PreviewStyle.VERTICAL);
        editor.setPlaceholder("Enter text here");
        editor.setAutoFocus(true);
        editor.setLanguage("es");
        editor.bindValue(valueSignal, valueSignal::set);

        // Viewer
        MarkdownViewer viewer = new MarkdownViewer("Markdown Viewer");

        Signal.effect(viewer, () -> {
            String value = valueSignal.get();
            viewer.setValue(value);
        });

        // Apply initial theme globally so components can auto-detect it
        updateTheme();

        // Add components
        add(themeControl, editor, viewer);
    }

    private HorizontalLayout createThemeControl() {
        HorizontalLayout layout = new HorizontalLayout();
        layout.setSpacing(true);

        Button darkThemeBtn = new Button("Dark Theme", e -> {
            currentTheme = "dark";
            updateTheme();
        });
        darkThemeBtn.setThemeName("primary");

        Button lightThemeBtn = new Button("Light Theme", e -> {
            currentTheme = "light";
            updateTheme();
        });

        layout.add(darkThemeBtn, lightThemeBtn);
        return layout;
    }

    private void updateTheme() {
        getElement().getNode().runWhenAttached(ui ->
                ui.getPage().executeJs("document.documentElement.setAttribute('theme', $0)", currentTheme));
    }
}
