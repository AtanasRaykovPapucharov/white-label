import { defineConfig } from '#q-app'
import { writeServiceWorker } from './scripts/offline.mjs'

export default defineConfig((ctx) => ({
  boot: ['gbh', 'i18n', 'head', 'offline'], // 'gbh' първи: прогресът от облака на хъба идва преди store-овете
  css: ['fonts.scss', 'app.scss'],
  extras: [], // icons: src/icons.js, letters: src/css/fonts.scss

  build: {
    // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
    viteVuePluginOptions: {
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
    },
    // hash routes: the built folder runs on any static host, in any sub-folder
    vueRouterMode: 'hash',
    publicPath: ctx.dev ? '/' : './',
    // npm run build:single – everything in one HTML file that opens with a double click
    ...(process.env.SINGLE && { distDir: 'dist/single' }),
    afterBuild({ quasarConf }) {
      if (process.env.SINGLE) return
      const { files, version } = writeServiceWorker(quasarConf.build.distDir)
      console.log(` Offline • ${files} files kept on the device, version ${version}`)
    },
    extendViteConf(conf) {
      if (!process.env.SINGLE) return
      conf.build.assetsInlineLimit = 1e8
      conf.build.cssCodeSplit = false
      conf.build.rolldownOptions = { ...conf.build.rolldownOptions, output: { codeSplitting: false } }
    },
  },

  devServer: { open: true },

  framework: {
    iconSet: 'svg-material-icons',
    lang: 'bg', // switched at run time by the settings store
    config: { notify: { position: 'top', timeout: 2200 } },
    plugins: ['Dialog', 'Notify', 'Lang'],
  },

  animations: [],
  pwa: { workboxMode: 'GenerateSW' },
  capacitor: { hideSplashscreen: true },
}))
