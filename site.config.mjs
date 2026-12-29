// 網站設定：改這個檔案就好
export default {
  title: '我的知識筆記',
  // 主頁上的綠色大字（拉丁文「筆記」）
  latinTitle: 'Notæ',
  description: '大學主科的手寫筆記，附題目、過程與解答',
  // 英文版
  en: {
    title: 'My Study Notes',
    description: 'Handwritten notes from my core university courses, with worked problems',
  },
  // 正式網址；分享預覽圖、sitemap 都靠它，換網域時要一起改
  url: 'https://hsury-notae.pages.dev',
  // 分享連結時的預覽圖（public/share.png）；換圖時把 v 加 1，LINE 才會重抓
  shareImage: '/share.png?v=1',
  // 換網站圖示時加 1，瀏覽器才會丟掉舊圖示
  iconVersion: 2,
  // 留言功能：到 https://giscus.app 產生後填入，留空則不顯示
  giscus: { repo: '', repoId: '', category: '', categoryId: '' },
};
