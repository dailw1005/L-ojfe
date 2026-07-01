<template>
  <div id="basicLayout">
    <a-layout style="min-height: 100vh">
      <a-layout-header v-if="!isAuthPage && !$route.meta?.hideGlobalHeader" class="header">
        <GlobalHeader />
      </a-layout-header>
      <a-layout-content :class="['content', isAuthPage ? 'auth' : '', $route.meta?.noPadding ? 'no-padding' : '']">
        <router-view />
      </a-layout-content>
      <a-layout-footer v-if="!isAuthPage && !$route.meta?.hideFooter" class="footer">
        由 Vue 3 与 Arco Design 驱动
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<style scoped>
#basicLayout {
}

#basicLayout .header {
  margin-bottom: 4px;
  box-shadow: 0 1px 5px var(--color-border);
}

#basicLayout .content {
  background: var(--color-bg-1);
  margin-bottom: 0;
  padding: 20px;
}

#basicLayout .content.no-padding {
  padding: 0;
}

#basicLayout .content.auth {
  background:
    radial-gradient(1200px 420px at 20% 8%, rgba(147, 197, 253, 0.35), transparent 42%),
    radial-gradient(900px 520px at 82% 92%, rgba(167, 243, 208, 0.35), transparent 48%),
    linear-gradient(135deg, #f8fafc, #ffffff 60%, #f9fafb);
  padding: 0;
  margin-bottom: 0;
  display: grid;
  min-height: calc(100vh);
  place-items: center;
}

#basicLayout .footer {
  background: var(--color-bg-2);
  padding: 4px 10px;
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  text-align: center;
  color: var(--color-text-2);
  border-top: 1px solid var(--color-border);
  backdrop-filter: saturate(180%) blur(8px);
  letter-spacing: 0.3px;
  font-size: 11px;
  line-height: 1.1;
}
</style>
<script>
import GlobalHeader from "@/components/GlobalHeader.vue";
export default {
  components: { GlobalHeader },
  computed: {
    isAuthPage() {
      return ["/login", "/register"].includes(this.$route?.path);
    },
  },
};

</script>
