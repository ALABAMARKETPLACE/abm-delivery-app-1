/**
 * Global Font Configuration
 *
 * Currently using System Font (San Francisco on iOS, Roboto on Android)
 * This provides a clean, professional appearance across all platforms.
 *
 * To add custom fonts (e.g., "Mail Sans Roman"):
 * 1. Create directory: assets/fonts/
 * 2. Add .ttf or .otf files to assets/fonts/
 * 3. Update the font family names below (e.g., 'MailSansRoman-Regular')
 * 4. Load them in app/_layout.tsx using expo-font's useFonts hook
 *
 * Example:
 * const [fontsLoaded] = useFonts({
 *   'MailSansRoman-Regular': require('../assets/fonts/MailSansRoman-Regular.ttf'),
 *   'MailSansRoman-Bold': require('../assets/fonts/MailSansRoman-Bold.ttf'),
 * });
 */

export const Fonts = {
  // Primary font family - System font (default)
  // Change these to your custom font name after loading
  regular: "System",
  medium: "System",
  semiBold: "System",
  bold: "System",
  extraBold: "System",

  // Font weights (work with system fonts and some custom fonts)
  weights: {
    regular: "400" as const,
    medium: "500" as const,
    semiBold: "600" as const,
    bold: "700" as const,
    extraBold: "800" as const,
  },
};

// Helper function to get font style object
export const getFontStyle = (
  weight: "regular" | "medium" | "semiBold" | "bold" | "extraBold" = "regular"
) => {
  return {
    fontFamily: Fonts[weight],
    fontWeight: Fonts.weights[weight],
  };
};

// Export default for convenience
export default Fonts;
