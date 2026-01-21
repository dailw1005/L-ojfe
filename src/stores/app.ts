import {defineStore} from "pinia";

export const useAppStore = defineStore("app", {
    state: () => ({
        theme: localStorage.getItem("theme") || "light",
        locale: "zh-CN",
    }),
    getters: {
        isDark: (state) => state.theme === "dark",
    },
    actions: {
        setTheme(theme: "light" | "dark") {
            this.theme = theme;
            localStorage.setItem("theme", theme);
        },
        setLocale(locale: string) {
            this.locale = locale;
        },
    },
});
