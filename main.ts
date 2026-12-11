import { mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

type Counts = { [id: string]: { reposts: number; quotes: number; likes: number } };
type Post = { id: string; handle: string; url: string; views: number; likes: number; replies: number; reposts: number; quotes: number };
type Entry = { posts: Post[] };

const VERSION = '1.0';

const parseCounts = (json: string): Counts => {
    const obj = JSON.parse(json);
    const counts: Counts = {};
    for (const row of obj) {
        const id = String(row.id);
        counts[id] = { reposts: Number(row.reposts), quotes: Number(row.quotes), likes: Number(row.likes) };
    }
    return counts;
};

const parseSnapshot = (json: string): Entry | null => {
    const obj = JSON.parse(json);
    if (obj.type === 'makefun/x-posts-counts/v1') {
        const posts: Post[] = [];
        for (const row of obj.rows) {
            const handle = String(row.handle);
            const id = String(row.id);
            posts.push({ id, handle, url: String(row.url), views: Number(row.views), likes: Number(row.likes), replies: Number(row.replies), reposts: Number(row.reposts), quotes: Number(row.quotes) });
        }
        return { posts };
    }
    return null;
};

const score = (posts: Post[]): number => {
    let s = 0;
    for (const p of posts) s += 2 * p.reposts + 2 * p.quotes + p.likes;
    return s;
};

const dir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.cwd();
mkdirSync(outDir, { recursive: true });

let files;
try {
    files = readdirSync(dir).filter((f) => f.endsWith('.in'));
} catch {
    files = [];
}
if (files.length === 0) {
    writeFileSync(join(outDir, 'posts.json'), '[]', 'utf8');
    process.exit(0);
}
const file = files[0];
const id = file.slice(0, -'.in'.length);
const snapshot = parseSnapshot(readFileSync(join(dir, file), 'utf8'));
if (!snapshot) {
    console.error('makefun/x-posts-counts/v1 not found');
    process.exit(2);
}
writeFileSync(join(outDir, 'posts.json'), JSON.stringify(snapshot, null, 2), 'utf8');
