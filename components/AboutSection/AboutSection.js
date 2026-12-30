import Image from 'next/image';
import Link from 'next/link';
import styles from './AboutSection.module.scss';

export default function AboutSection() {
  return (
    <div className={styles['about-card']}>
      <Image
        src="/bonnie-mellott-about.jpg"
        alt="Bonnie Mellott"
        width={90}
        height={90}
        className={styles.photo}
        unoptimized
      />
      <div className={styles.content}>
        <p className={styles.eyebrow}>The lady in the basement</p>
        <h2 className={styles.heading}>Hi, I&apos;m Bonnie</h2>
        <p>
          Since 2021, I&apos;ve been making cocktails and testing bottles and bar gear in my basement bar,{' '}
          <a href="https://www.youtube.com/@CocktailUnderground" target="_blank" rel="noopener noreferrer">
            camera rolling the whole time
          </a>
          . Everything here is something I&apos;ve actually made and tried myself.
        </p>
        <p className={styles['more-link']}>
          <Link href="/about">More about me</Link>
        </p>
      </div>
    </div>
  );
}
