const { withPodfile } = require('expo/config-plugins');

const withSimulatorArchFix = (config) => {
    return withPodfile(config, (config) => {
        const podfile = config.modResults.contents;

        // The code we want to ensure is present in post_install
        const fixCode = `
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        config.build_settings["EXCLUDED_ARCHS[sdk=iphonesimulator*]"] = "arm64"
      end
    end
    `;

        // Regex to find the post_install block and insert our code
        // Standard Expo Podfile ends with use_expo_modules! and then post_install

        if (podfile.includes('post_install do |installer|')) {
            // If block exists, insert at the beginning of it
            config.modResults.contents = podfile.replace(
                'post_install do |installer|',
                `post_install do |installer|${fixCode}`
            );
        } else {
            // Fallback: This is risky if use_react_native! handles it, usually Expo always has one.
            // We will append it at the end if not found? No, Podfile syntax matters.
            // Standard expo prebuild creates one.
            console.warn('Could not find post_install block in Podfile, arch fix might not apply.');
        }

        return config;
    });
};

module.exports = withSimulatorArchFix;
