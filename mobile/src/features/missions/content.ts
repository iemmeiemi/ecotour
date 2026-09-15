import { discoveryContentMode } from '../../config/discovery-content';

export type LocalizedCopy = { en: string; vi: string };
export const localized = (copy: LocalizedCopy, language: string) => language === 'vi' ? copy.vi : copy.en;
export type MissionStory = { imageUrl: string; heading: LocalizedCopy; story: LocalizedCopy; interest: LocalizedCopy };
export type ExperienceStory = {
  imageUrl: string; hostImageUrl: string; hostName: LocalizedCopy; hostProfileId: string; spotId: string;
  category: LocalizedCopy; subtitle: LocalizedCopy; spotName: LocalizedCopy;
  includes: LocalizedCopy[]; preparation: LocalizedCopy; mapSearch: string; area: LocalizedCopy;
  reviews: { id: string; name: string; copy: LocalizedCopy }[];
};
export interface MissionContentAdapter {
  mission(slug: string): MissionStory | null;
  experience(id: string): ExperienceStory | null;
}
const mission: MissionStory = {
  imageUrl: 'https://www.figma.com/api/mcp/asset/352bf030-9ea7-4abb-9276-8bb5995e4eb8.png',
  heading: { en: 'The Meaning Behind the Harvest', vi: 'Ý nghĩa phía sau mùa thu hoạch' },
  story: { en: 'In Hướng Phùng, coffee connects families with the landscape they care for. Follow the journey from ripe cherries to the cup and discover the patience behind each harvest.', vi: 'Ở Hướng Phùng, cà phê gắn kết các gia đình với vùng đất họ chăm sóc. Theo hành trình từ quả chín đến tách cà phê và khám phá sự tỉ mỉ trong mỗi mùa thu hoạch.' },
  interest: { en: 'Look beyond the finished cup: learn about shade-grown coffee, local growing traditions and the work that goes into selecting ripe cherries.', vi: 'Khám phá phía sau tách cà phê: tìm hiểu cách trồng dưới tán cây, tập quán canh tác địa phương và công việc lựa chọn từng quả chín.' },
};
const experience: ExperienceStory = {
  imageUrl: 'https://www.figma.com/api/mcp/asset/189e7d6e-f01c-4ef9-af8f-02c7fa099375.png',
  hostImageUrl: 'https://www.figma.com/api/mcp/asset/fd691d61-9881-4fb8-b6fc-472a23a06dcb.png',
  hostName: { en: 'Ms. Lan', vi: 'Cô Lan' }, hostProfileId: 'host-lan', spotId: 'spot-ms-lan-coffee-garden',
  category: { en: 'Ecological farming experience', vi: 'Trải nghiệm nông nghiệp sinh thái' },
  subtitle: { en: 'Coffee harvest with Ms. Lan · Khe Sanh terroir', vi: 'Thu hoạch cà phê cùng Cô Lan · Vùng đất Khe Sanh' },
  spotName: { en: "Ms. Lan's Coffee Garden", vi: 'Vườn cà phê Cô Lan' },
  includes: [
    { en: 'Traditional tools: a woven bamboo basket and a conical hat.', vi: 'Dụng cụ truyền thống: gùi tre đan tay và nón lá đi nương.' },
    { en: 'Harvest guidance: learn how to select ripe coffee cherries.', vi: 'Hướng dẫn thu hoạch: tìm hiểu cách lựa chọn quả cà phê chín.' },
    { en: 'Coffee tasting at the farm.', vi: 'Thưởng thức cà phê tại vườn.' },
  ],
  preparation: { en: 'Wear shoes with good grip and bring a light jacket for the cool highland morning. Confirm arrangements with the host before your visit.', vi: 'Mang giày chống trượt và áo khoác mỏng cho buổi sáng vùng cao. Xác nhận các sắp xếp với host trước khi đến.' },
  mapSearch: 'Huong Phung, Quang Tri, Vietnam', area: { en: 'Hướng Phùng, Quảng Trị', vi: 'Hướng Phùng, Quảng Trị' },
  reviews: [
    { id: 'sample-nam', name: 'Hoàng Nam', copy: { en: 'The misty morning was beautiful. Learning to pick the cherries carefully made me appreciate every cup.', vi: 'Buổi sáng mờ sương rất đẹp. Học cách hái từng quả cẩn thận khiến tôi thêm trân trọng mỗi tách cà phê.' } },
    { id: 'sample-mai', name: 'Thanh Mai', copy: { en: 'Walking between the coffee rows with a bamboo basket was a peaceful experience.', vi: 'Đi giữa những hàng cà phê với chiếc gùi tre là một trải nghiệm thật thư thái.' } },
  ],
};
export function createMissionContent(mode: 'mock' | 'none'): MissionContentAdapter {
  return {
    mission: slug => mode === 'mock' && slug === 'harvest-coffee-huong-phung' ? mission : null,
    experience: id => mode === 'mock' && id === 'e5555555-5555-4555-8555-555555555555' ? experience : null,
  };
}
export const missionContent = createMissionContent(discoveryContentMode);
