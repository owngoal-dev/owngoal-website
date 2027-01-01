import { rspack } from '@rspack/core';
import { ReactRefreshRspackPlugin } from '@rspack/plugin-react-refresh';

export default (_env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    mode: isDev ? 'development' : 'production',
    entry: {
      main: './src/main.jsx',
    },
    output: {
      publicPath: '/',
      filename: isDev ? 'assets/[name].js' : 'assets/[name].[contenthash:8].js',
      cssFilename: isDev ? 'assets/[name].css' : 'assets/[name].[contenthash:8].css',
      clean: true,
    },
    resolve: {
      extensions: ['.js', '.jsx'],
    },
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'builtin:swc-loader',
            options: {
              jsc: {
                parser: {
                  syntax: 'ecmascript',
                  jsx: true,
                },
                transform: {
                  react: {
                    runtime: 'automatic',
                    development: isDev,
                    refresh: isDev,
                  },
                },
              },
            },
          },
        },
        {
          test: /\.css$/,
          use: ['postcss-loader'],
          type: 'css',
        },
      ],
    },
    plugins: [
      new rspack.HtmlRspackPlugin({
        template: './index.html',
      }),
      new rspack.CopyRspackPlugin({
        patterns: [
          {
            from: 'public',
            to: '.',
          },
        ],
      }),
      isDev && new ReactRefreshRspackPlugin(),
    ].filter(Boolean),
    devServer: {
      historyApiFallback: true,
      hot: true,
    },
  };
};
