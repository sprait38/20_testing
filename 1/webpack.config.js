const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ImageMinimizerPlugin = require('image-minimizer-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

// env приходит из --env: при `webpack serve` его нет, поэтому значение по умолчанию
module.exports = (env = {}) => {
  const isProd = Boolean(env.prod);
  const styleLoaders = [isProd ? MiniCssExtractPlugin.loader : 'style-loader', 'css-loader'];

  return {
    entry: './src/index.js',
    output: {
      filename: 'main.[contenthash].js',
      path: path.resolve(__dirname, 'dist'),
      clean: true,
    },
    module: {
      rules: [
        {
          test: /\.(png|svg|jpg|jpeg|gif)$/i,
          type: 'asset/resource',
        },
        {
          test: /\.css$/i,
          use: styleLoaders,
        },
        {
          test: /\.s[ac]ss$/i,
          use: [...styleLoaders, 'sass-loader'],
        },
        {
          test: /\.m?js$/,
          exclude: /(node_modules|bower_components)/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env'],
            },
          },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({ template: './index.html' }),
      // извлекаем CSS в отдельный файл только для production-сборки
      ...(isProd ? [new MiniCssExtractPlugin({ filename: 'main.[contenthash].css' })] : []),
    ],
    devServer: {
      historyApiFallback: true,
      hot: true,
      // HtmlWebpackPlugin отдаёт index.html из памяти, статика с диска не нужна
      static: false,
    },
    optimization: {
      minimizer: [
        '...',
        new ImageMinimizerPlugin({
          minimizer: {
            implementation: ImageMinimizerPlugin.imageminMinify,
            options: {
              plugins: [
                ['gifsicle', { interlaced: true }],
                ['mozjpeg', { progressive: false, quality: 50 }],
                ['pngquant', { quality: [0.3, 0.5] }],
                [
                  'svgo',
                  {
                    plugins: [
                      { name: 'removeViewBox', active: true },
                      { name: 'removeMetadata', active: true },
                      {
                        name: 'addAttributesToSVGElement',
                        params: { attributes: [{ xmlns: 'http://www.w3.org/2000/svg' }] },
                      },
                    ],
                  },
                ],
              ],
            },
          },
        }),
      ],
    },
  };
};
