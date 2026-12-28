import { defineConfig } from '#q-app'

export default defineConfig((ctx) => ({
  boot: ['i18n', 'head'],
  css: ['app.scss'],
  extras: ['material-icons'],

  build: {
    // hash routes: the built folder runs on any static host, in any sub-folder
    vueRouterMode: 'hash',
    publicPath: ctx.dev ? '/' : './',
    // npm run build:single – everything in one HTML file that opens with a double click
    ...(process.env.SINGLE && { distDir: 'dist/single' }),
    extendViteConf(conf) {
      if (!process.env.SINGLE) return
      conf.build.assetsInlineLimit = 1e8
      conf.build.cssCodeSplit = false
      conf.build.rolldownOptions = { ...conf.build.rolldownOptions, output: { codeSplitting: false } }
    },
  },

  devServer: { open: true },

  framework: {
    iconSet: 'material-icons',
    lang: 'bg', // switched at run time by the settings store
    config: { notify: { position: 'top', timeout: 2200 } },
    plugins: ['Dialog', 'Notify', 'Lang'],
  },

  animations: [],
  pwa: { workboxMode: 'GenerateSW' },
  capacitor: { hideSplashscreen: true },
}))
