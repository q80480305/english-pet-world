# 本地素材清单

## 宠物

public/assets/pets/ 含 Puppy、Cat、Rabbit、Hamster、Turtle、Bird 六种原创 SVG。每只宠物有 idle、happy、comfort、eat、sleep、play、wash、celebrate 八种状态，另提供简写待机图。主显示立绘在 public/assets/pets/sprites/，每种宠物有 idle、happy、sleep、surprised 四个透明 PNG 姿态。

## 词汇卡片

public/assets/vocabulary/ 含 47 张原创、单主体矢量卡片，覆盖 32 道样题和照护词汇，例如 book、teacher、tree、ball、pet-food、brush、towel、bed、hat 与动作/问候词。由 assetUrl(key) 按资源键查找。

## 游戏物品

public/assets/toys/ 包含球、书本、帽子、香蕉、鞋、食物、清洁用品、家具、宠物和奖励物品。共有 21 件，香蕉和鞋使用矢量源稿导出的 WebP。红蓝帽各自共享一份商店、衣柜、照护及穿戴层图像。

## 界面图标

public/assets/icons/ 含 paw、feed、clean、play、dress、learn、home、wardrobe、shop、collection、parents、speaker、pause、coin、star、energy 和 connection 等 22 个 SVG 图标。

## 替换策略

当前矢量素材为可运行的原创基础资产，不依赖远程图片。更换插画时保留 assetKey 与 manifest API，题库和界面无需写入远程资源 URL。商店中的场景装饰使用 CSS 与少量系统 emoji 装饰，宠物角色优先使用透明 PNG，加载失败时由 PetArtwork 绘制备用图。
