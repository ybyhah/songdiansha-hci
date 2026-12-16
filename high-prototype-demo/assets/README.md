# 送点啥课程原型素材说明

2026-12-14 更新。运行时路径集中在 `../hifi.js` 的 `giftAssets`，商品容器使用 `data-photo`，场景图加 `data-scene`。详情、评价及包装共用同一套资源。`neck` 和 `massage` 共用按摩仪图片。错误加载只尝试一次 `fallback.svg`。

## 来源

- 18 个 WebP 由 OpenAI ImageGen 生成，使用 Sharp 按两张 3×3 图集拆分，每张为 412 或 410 像素正方形。普通文件为近景，`-scene` 为居家场景。素材键依次为 massage、scarf、aroma、tea、cup、bath、pillow、box、bird。分别对应按摩仪、围巾、香薰、茶具、保温杯、足浴盆、乳胶枕、包装和木鸟。未使用第三方品牌或真人肖像。
- `store.svg`、`fallback.svg` 和根目录 `avatar-1.svg` 至 `avatar-5.svg` 为本轮原创矢量图。根目录 `ai-icon.svg` 沿用项目图标。无远程图片依赖。
- 图集只作选礼视觉参考，无法证明实物颜色、材质、件数与包装。四张轮播包含场景、近景全图、近景放大和通用包装。评价图片来自相同素材库，无真实买家背书。

## 扫描范围与数据边界

检查 28 个 HTML 入口及公共 JS、CSS、SVG。原有 35 个 media-photo 位置覆盖礼品池、店铺、详情评价、AI 结果、购物车、关系人详情、备选礼与社区。另替换社区文字图片位、店铺叉号、客服内嵌头像及话筒。原订单列表为文字行，未增加图片栏。未发现独立活动 banner、分类占位图、空状态插画或测试外链。保留表单输入提示、功能图标和发布图片入口。

账号、联系人、地址、社区、价格、评分、销量、订单、物流、优惠券、日期及评价仍按课程演示数据理解。正式使用需核对商品资料、真实店标和二维码，获得授权的用户资料、评价和照片，并提供对应商品批次的质检、溯源与店铺资质文件。未提供的证照不显示核验成功。
paper.webp 由 OpenAI ImageGen 生成，用于溯源页的纸质样张背景。证书信息为虚构数据，无认证效力。
occasion.webp 是为送点啥原创生成的礼盒横幅，来源为 OpenAI ImageGen，经 Sharp 缩放并转换为 WebP。

2026-12-14 · lamp / clock / vase / journal / pen / wallet / headphones / speaker / coffee 与 wrap-* 为 OpenAI ImageGen 原创无品牌配图，使用 Sharp 分格导出 WebP。商品描述与参考价为本地选品数据，无供应商库存或认证依据。
