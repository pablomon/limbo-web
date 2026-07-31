import {defineCliConfig} from 'sanity/cli'

// El projectId y el appId son propios de cada cuenta de Sanity, así que no se
// hardcodean aquí: se leen del entorno. En local van en studio/.env (ver
// .env.example); en CI, desde los secrets del repositorio.
//
//   SANITY_STUDIO_PROJECT_ID  → el proyecto de manage.sanity.io
//   SANITY_STUDIO_APP_ID      → la app del Studio desplegado, para que
//                               `sanity deploy` no pregunte por el hostname
export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production'
  },
  deployment: {
    appId: process.env.SANITY_STUDIO_APP_ID,
    // Desactivado a propósito: con autoUpdates Sanity actualiza por su cuenta el
    // Studio desplegado, y el código del repo deja de ser la única verdad.
    autoUpdates: false,
  }
})
