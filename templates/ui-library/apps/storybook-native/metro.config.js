const path = require('node:path');
const { withStorybook } = require('@storybook/react-native/metro/withStorybook');
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');
const { extra: extraThemes } = require('{{scope}}/theme/themes.json');

const LIBRARY = '{{scope}}/react-native';
const LIBRARY_ENTRY = path.resolve(__dirname, '../../packages/react-native/src/index.ts');

const config = getDefaultConfig(__dirname);

// The library resolves to its source: edits show up with Fast Refresh, without building it.
config.resolver.resolveRequest = (context, moduleName, platform) =>
  moduleName === LIBRARY
    ? { type: 'sourceFile', filePath: LIBRARY_ENTRY }
    : context.resolveRequest(context, moduleName, platform);

// withUniwindConfig has to be the outermost wrapper.
module.exports = withUniwindConfig(withStorybook(config, { configPath: path.resolve(__dirname, '.rnstorybook') }), {
  cssEntryFile: './global.css',
  dtsFile: './uniwind-types.d.ts',
  extraThemes,
});
