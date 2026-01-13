export const BlockType = {
  Move: "move",
  Turn: "turn",
  GoTo: "goto",
  Say: "say",
  Think: "think",
  Repeat: "repeat",
};

export const CATEGORY_COLORS = {
  Motion: "bg-blue-500",
  Looks: "bg-purple-500",
  Control: "bg-orange-500",
};

export const PALETTE = [
  {
    category: "Motion",
    blocks: [BlockType.Move, BlockType.Turn, BlockType.GoTo],
  },
  {
    category: "Looks",
    blocks: [BlockType.Say, BlockType.Think],
  },
  {
    category: "Control",
    blocks: [BlockType.Repeat],
  },
];
