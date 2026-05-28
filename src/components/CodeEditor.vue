<template>
  <div class="code-editor" ref="codeEditorRef" style="min-height: 400px; height: 100%;"></div>
</template>

<script setup lang="ts">
import * as monaco from "monaco-editor";
import { onMounted, ref, toRaw, watch } from "vue";

const props = defineProps<{
  value: string;
  language?: string;
  theme?: string;
  handleChange: (v: string) => void;
}>();

const codeEditorRef = ref();
const editor = ref();

watch(
  () => props.language,
  () => {
    if (editor.value) {
      monaco.editor.setModelLanguage(
        toRaw(editor.value).getModel(),
        props.language || "java"
      );
    }
  }
);

watch(
  () => props.theme,
  () => {
    if (editor.value) {
      monaco.editor.setTheme(props.theme || "vs-dark");
    }
  }
);

watch(
  () => props.value,
  (newValue) => {
    if (editor.value) {
      const currentValue = toRaw(editor.value).getValue();
      if (newValue !== currentValue) {
        toRaw(editor.value).setValue(newValue);
      }
    }
  }
);

onMounted(() => {
  if (!codeEditorRef.value) {
    return;
  }
  
  editor.value = monaco.editor.create(codeEditorRef.value, {
    value: props.value,
    language: props.language || "java",
    automaticLayout: true,
    colorDecorators: true,
    minimap: {
      enabled: true,
    },
    readOnly: false,
    theme: props.theme || "vs-dark",
    lineNumbers: "on",
    roundedSelection: false,
    scrollBeyondLastLine: false,
  });

  editor.value.onDidChangeModelContent(() => {
    props.handleChange(toRaw(editor.value).getValue());
  });
});
</script>

<style scoped>
.code-editor {
  width: 100%;
  height: 100%;
}
</style>
