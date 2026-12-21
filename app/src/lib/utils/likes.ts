export function getMichefelinStars(likes: number): number {
    if (likes >= 5000) return 3;
    if (likes >= 1000) return 2;
    // comment to test just 1
    if (likes >= 100) return 1;
    if (likes >= 1) return 1;
    return 0;
}