import React, { useEffect, useState } from 'react';
import {
  GiKatana,
  GiBroadsword,
  GiDaggers,
  GiPocketBow,
  GiBowArrow,
  GiCrossbow,
  GiBattleAxe,
  GiWarhammer,
  GiMaceHead,
  GiSpearHook,
  GiTrident,
  GiShield,
  GiRoundShield,
  GiHelmet,
  GiVisoredHelm,
  GiBreastplate,
  GiChestArmor,
  GiGloves,
  GiGauntlet,
  GiBeltArmor,
  GiLegArmor,
  GiGreaves,
  GiBoots,
  GiLeatherBoot,
  GiCloak,
  GiRing,
  GiNecklace,
  GiGemPendant,
  GiPotionBall,
  GiHealthPotion,
  GiScrollUnfurled,
  GiTorch,
  GiLantern,
  GiKeyring,
  GiLockpicks,
  GiCoins,
  GiBackpack,
  GiRopeCoil,
  GiQuiver,
  GiArrowCluster,
  GiCrystalWand,
  GiSpellBook,
  GiSparkles,
  GiFire,
  GiSnowflake1,
  GiLightningTrio,
  GiPoisonBottle,
  GiDeathSkull,
  GiFeather,
  GiWrench,
} from 'react-icons/gi';
import { AnyItem, getItemSlots } from '../../utils/inventoryCatalog';
import { isWebmMedia, sanitizeAvatarUrl } from '../../utils/imageUpload';

export const ItemIcon: React.FC<{ item: AnyItem; size?: number; className?: string }> = ({
  item,
  size = 18,
  className = '',
}) => {
  const rawName = (item.name || '').toLowerCase();
  const mag = ('magicalEffect' in item && item.magicalEffect ? item.magicalEffect : '').toLowerCase();
  const desc = ('description' in item && item.description ? item.description : '').toLowerCase();
  const extras = ('extras' in item && item.extras ? item.extras : '').toLowerCase();
  const tagText = `${rawName} ${mag} ${desc} ${extras}`;
  const primarySlot = getItemSlots(item)[0];

  let MainIcon: React.ComponentType<{ size?: number; className?: string }> = GiBackpack;
  let defaultColor = 'text-sky-400';

  if (item.category === 'weapon') {
    defaultColor = 'text-amber-400';
    if (rawName.includes('katana') || rawName.includes('odachi') || rawName.includes('wakizashi') || rawName.includes('sabre') || rawName.includes('cimitarra')) {
      MainIcon = GiKatana;
    } else if (rawName.includes('adaga') || rawName.includes('punhal') || rawName.includes('faca') || rawName.includes('estilete') || rawName.includes('kukri')) {
      MainIcon = GiDaggers;
    } else if (rawName.includes('besta') || rawName.includes('balestra')) {
      MainIcon = GiCrossbow;
    } else if (rawName.includes('arco curto') || rawName.includes('funda')) {
      MainIcon = GiPocketBow;
    } else if (rawName.includes('arco')) {
      MainIcon = GiBowArrow;
    } else if (rawName.includes('machado') || rawName.includes('alabarda') || rawName.includes('machadinha')) {
      MainIcon = GiBattleAxe;
    } else if (rawName.includes('martelo') || rawName.includes('marreta')) {
      MainIcon = GiWarhammer;
    } else if (rawName.includes('maça') || rawName.includes('maca') || rawName.includes('clava') || rawName.includes('mangual') || rawName.includes('porrete')) {
      MainIcon = GiMaceHead;
    } else if (rawName.includes('tridente') || rawName.includes('forquilha')) {
      MainIcon = GiTrident;
    } else if (rawName.includes('lança') || rawName.includes('lanca') || rawName.includes('pique') || rawName.includes('glaive') || rawName.includes('bastão')) {
      MainIcon = GiSpearHook;
    } else if (rawName.includes('cajado') || rawName.includes('varinha') || rawName.includes('cetro')) {
      MainIcon = GiCrystalWand;
      defaultColor = 'text-violet-300';
    } else {
      MainIcon = GiBroadsword;
    }
  } else if (item.category === 'projectile') {
    defaultColor = 'text-emerald-400';
    if (rawName.includes('aljava') || rawName.includes('coldre')) {
      MainIcon = GiQuiver;
    } else {
      MainIcon = GiArrowCluster;
    }
  } else if (item.category === 'armor') {
    defaultColor = 'text-cyan-400';
    if (rawName.includes('broquel') || rawName.includes('redondo')) {
      MainIcon = GiRoundShield;
    } else if (rawName.includes('escudo') || rawName.includes('pavês') || rawName.includes('paves') || primarySlot === 'off_hand') {
      MainIcon = GiShield;
    } else if (rawName.includes('viseira') || rawName.includes('fechado') || rawName.includes('elmo')) {
      MainIcon = GiVisoredHelm;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('coifa') || rawName.includes('capuz') || rawName.includes('coroa') || rawName.includes('tiara') || primarySlot === 'head') {
      MainIcon = GiHelmet;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('bota') || rawName.includes('coturno') || rawName.includes('sabatona') || rawName.includes('sapato') || primarySlot === 'feet') {
      MainIcon = rawName.includes('couro') ? GiLeatherBoot : GiBoots;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('greva')) {
      MainIcon = GiGreaves;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('perneira') || rawName.includes('calça') || rawName.includes('calca') || primarySlot === 'legs') {
      MainIcon = GiLegArmor;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('manopla')) {
      MainIcon = GiGauntlet;
    } else if (rawName.includes('luva') || rawName.includes('braçadeira') || rawName.includes('bracelete') || primarySlot === 'hands' || primarySlot === 'wrist') {
      MainIcon = GiGloves;
    } else if (rawName.includes('cinto') || rawName.includes('faixa') || primarySlot === 'waist') {
      MainIcon = GiBeltArmor;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('couraça') || rawName.includes('placa')) {
      MainIcon = GiBreastplate;
    } else {
      MainIcon = GiChestArmor;
    }
  } else if (item.category === 'accessory') {
    defaultColor = 'text-violet-400';
    if (rawName.includes('anel') || rawName.includes('aliança') || rawName.includes('selo') || primarySlot === 'finger') {
      MainIcon = GiRing;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('colar') || rawName.includes('gargantilha') || primarySlot === 'neck') {
      MainIcon = GiNecklace;
    } else if (rawName.includes('capa') || rawName.includes('manto') || primarySlot === 'back') {
      MainIcon = GiCloak;
      defaultColor = 'text-indigo-300';
    } else if (rawName.includes('cajado') || rawName.includes('foco') || rawName.includes('varinha')) {
      MainIcon = GiCrystalWand;
    } else {
      MainIcon = GiGemPendant;
    }
  } else {
    defaultColor = 'text-sky-400';
    if (rawName.includes('veneno') || rawName.includes('toxina') || rawName.includes('ácido') || rawName.includes('acido')) {
      MainIcon = GiPoisonBottle;
      defaultColor = 'text-lime-400';
    } else if (rawName.includes('poção') || rawName.includes('pocao') || rawName.includes('elixir') || rawName.includes('unguento') || rawName.includes('antídoto')) {
      MainIcon = rawName.includes('vida') || rawName.includes('cura') || rawName.includes('alívio') ? GiHealthPotion : GiPotionBall;
      defaultColor = 'text-rose-400';
    } else if (rawName.includes('grimório') || rawName.includes('grimorio') || rawName.includes('livro') || rawName.includes('tomo')) {
      MainIcon = GiSpellBook;
      defaultColor = 'text-violet-300';
    } else if (rawName.includes('pergaminho') || rawName.includes('mapa') || rawName.includes('carta')) {
      MainIcon = GiScrollUnfurled;
      defaultColor = 'text-amber-200';
    } else if (rawName.includes('lamparina') || rawName.includes('lanterna')) {
      MainIcon = GiLantern;
      defaultColor = 'text-amber-400';
    } else if (rawName.includes('tocha') || rawName.includes('pederneira') || rawName.includes('fogo')) {
      MainIcon = GiTorch;
      defaultColor = 'text-orange-400';
    } else if (rawName.includes('corda') || rawName.includes('gancho')) {
      MainIcon = GiRopeCoil;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('gazua') || rawName.includes('arrombamento')) {
      MainIcon = GiLockpicks;
      defaultColor = 'text-slate-300';
    } else if (rawName.includes('chave')) {
      MainIcon = GiKeyring;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('moeda') || rawName.includes('gema') || rawName.includes('ouro') || rawName.includes('tesouro')) {
      MainIcon = GiCoins;
      defaultColor = 'text-amber-400';
    } else if (rawName.includes('pena') || rawName.includes('tinta')) {
      MainIcon = GiFeather;
      defaultColor = 'text-sky-300';
    } else if (rawName.includes('ferramenta') || rawName.includes('kit') || rawName.includes('amolar') || rawName.includes('martelo')) {
      MainIcon = GiWrench;
      defaultColor = 'text-yellow-400';
    } else {
      MainIcon = GiBackpack;
    }
  }

  let LayerIcon: React.ComponentType<{ size?: number; className?: string }> | null = null;
  let layerColor = '';
  if (tagText.includes('fogo') || tagText.includes('chama') || tagText.includes('ígneo') || tagText.includes('igneo') || tagText.includes('brasa')) {
    LayerIcon = GiFire;
    layerColor = 'text-orange-400';
  } else if (tagText.includes('gelo') || tagText.includes('gélido') || tagText.includes('gelido') || tagText.includes('glacial') || tagText.includes('neve')) {
    LayerIcon = GiSnowflake1;
    layerColor = 'text-cyan-300';
  } else if (tagText.includes('raio') || tagText.includes('elétrico') || tagText.includes('eletrico') || tagText.includes('relâmpago') || tagText.includes('trovão')) {
    LayerIcon = GiLightningTrio;
    layerColor = 'text-yellow-300';
  } else if (tagText.includes('necro') || tagText.includes('sombri') || tagText.includes('maldiç') || tagText.includes('caveira')) {
    LayerIcon = GiDeathSkull;
    layerColor = 'text-purple-300';
  } else if (mag.length > 0 || rawName.includes('rúnic') || rawName.includes('runic') || rawName.includes('mágic') || rawName.includes('arcano')) {
    LayerIcon = GiSparkles;
    layerColor = 'text-violet-300';
  }

  const badgeSize = Math.max(9, Math.round(size * 0.48));

  return (
    <span className="relative inline-flex items-center justify-center shrink-0">
      <MainIcon size={size} className={className || defaultColor} />
      {LayerIcon && (
        <span
          className={`absolute -top-1 -right-1.5 rounded-full bg-[#090614]/90 p-[1px] ${layerColor} drop-shadow-[0_0_4px_currentColor] pointer-events-none`}
        >
          <LayerIcon size={badgeSize} />
        </span>
      )}
    </span>
  );
};

export const ItemVisual: React.FC<{
  item: AnyItem;
  size?: number;
  className?: string;
  fillContainer?: boolean;
}> = ({ item, size = 22, className = '', fillContainer = false }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const safeUrl = item.imageUrl ? sanitizeAvatarUrl(item.imageUrl) : null;

  useEffect(() => {
    setImgError(false);
    setImgLoaded(false);
  }, [safeUrl]);

  if (safeUrl && !imgError) {
    const mediaCls = fillContainer
      ? `w-full h-full object-contain transition-opacity duration-200 ${imgLoaded ? 'opacity-100' : 'opacity-0'} ${className}`
      : `w-full h-full object-contain rounded-lg transition-opacity duration-200 ${imgLoaded ? 'opacity-100' : 'opacity-0'} ${className}`;
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-60">
            <ItemIcon item={item} size={size} className={className} />
          </div>
        )}
        {isWebmMedia(safeUrl) ? (
          <video
            key={safeUrl}
            src={safeUrl}
            autoPlay
            loop
            muted
            playsInline
            onLoadedData={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={mediaCls}
          />
        ) : (
          <img
            key={safeUrl}
            src={safeUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={mediaCls}
          />
        )}
      </div>
    );
  }

  return <ItemIcon item={item} size={size} className={className} />;
};

export const ItemShowcaseBanner: React.FC<{
  url: string;
  alt: string;
  borderColor: string;
  compact?: boolean;
}> = ({ url, alt, borderColor, compact = false }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const safeUrl = sanitizeAvatarUrl(url);

  useEffect(() => {
    setImgError(false);
    setImgLoaded(false);
  }, [safeUrl]);

  if (!safeUrl || imgError) return null;

  const sizeLimitCls = compact ? 'max-h-36' : 'max-h-64 sm:max-h-80';
  const reserveBoxCls = !imgLoaded
    ? compact
      ? 'min-w-[200px] min-h-[112px]'
      : 'min-w-[260px] min-h-[176px]'
    : '';

  return (
    <div className="flex justify-center w-full">
      <div
        className={`relative inline-block max-w-full overflow-hidden rounded-2xl border bg-[#06040d] ${reserveBoxCls}`}
        style={{ borderColor: `${borderColor}55` }}
      >
        {!imgLoaded && (
          <div className="absolute inset-0 overflow-hidden bg-white/[0.02] pointer-events-none">
            <div
              className="absolute inset-y-0 w-1/2 animate-atlas-shimmer opacity-35"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.12), transparent)',
              }}
            />
          </div>
        )}
        {isWebmMedia(safeUrl) ? (
          <video
            src={safeUrl}
            autoPlay
            loop
            muted
            playsInline
            onLoadedData={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`block w-auto max-w-full h-auto ${sizeLimitCls} transition-opacity duration-200 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <img
            src={safeUrl}
            alt={alt}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`block w-auto max-w-full h-auto ${sizeLimitCls} transition-opacity duration-200 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080512]/70 via-transparent to-black/20 pointer-events-none" />
      </div>
    </div>
  );
};
