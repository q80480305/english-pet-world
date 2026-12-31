import { assetUrl } from '../assets/manifest.js';
import { PetArtwork } from './PetArtwork.jsx';
import { CARE_CATEGORIES, SHOP_ITEMS, ownsProduct } from './shopCatalog.js';

const tabs = [
  ['all', '全部'], ...Object.entries(CARE_CATEGORIES).map(([id, c]) => [id, c.label]),
  ['pet', '新伙伴'], ['owned', '已拥有'],
];

export function ShopPage({ coins, inventory, pets, activePet, category, setCategory, onBuy, onUse, onSpeak }) {
  const products = SHOP_ITEMS.filter(item => category === 'all' || item.category === category ||
    (category === 'owned' && ownsProduct(item, inventory, pets)));
  return <div className="page shop-page">
    <div className="page-heading">
      <div><div className="eyebrow">A LITTLE SOMETHING FOR YOUR FRIEND <span /></div>
        <h1>小小商店</h1><p>点图片听英语，买到的道具可以一直用。</p></div>
      <div className="shop-balance"><img src={assetUrl('coin')} alt="" />{coins}</div>
    </div>
    <div className="shop-tabs" role="group" aria-label="商品分类">
      {tabs.map(([id, label]) => <button key={id} className={category === id ? 'active' : ''}
        aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}
    </div>
    <div className="shop-grid">
      {products.map((item, index) => {
        const owned = ownsProduct(item, inventory, pets);
        const pet = item.category === 'pet';
        const active = pet && item.petSpecies === activePet?.species;
        const action = pet ? active ? '正在陪你' : '一起玩' : CARE_CATEGORIES[item.category].use;
        return <article key={item.id} data-product={item.id} className={'shop-item shop-item-' + index % 4}>
          <button className="shop-item-art" aria-label={'听 ' + item.name} onClick={() => onSpeak(item.name)}>
            {pet ? <PetArtwork species={item.petSpecies} state="happy" label={item.zh} /> :
              <img src={assetUrl(item.assetKey)} alt="" draggable="false" />}
            <span className="item-shine" aria-hidden="true">✦</span>
            <img className="item-voice" src={assetUrl('icon.speaker')} alt="" />
          </button>
          <div className="shop-item-copy">
            <span>{owned ? '✓ 已拥有' : pet ? '新伙伴' : CARE_CATEGORIES[item.category].label}</span>
            <h3>{item.zh}</h3><p lang="en">{item.name}</p>
            {owned ? <button className="product-use" disabled={active} onClick={() => onUse(item)}>{action}</button>
              : <button onClick={() => onBuy(item)} aria-label={item.zh + '，' + item.price + ' 金币，选一个'}>
                <img src={assetUrl('coin')} alt="" />{item.price} · 选一个
              </button>}
          </div>
        </article>;
      })}
    </div>
    <div className="shop-note">基础照护道具免费。所有小伙伴都能分享买到的道具。</div>
  </div>;
}
