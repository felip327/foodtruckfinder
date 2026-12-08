import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'br.com.senai.foodtruckfinder',
  appName: 'FoodTruckFinder',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
}

export default config