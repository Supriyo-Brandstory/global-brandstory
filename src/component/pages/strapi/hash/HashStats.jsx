import styles from "@/style/common/hashStats.module.css";

export default function HashStats({ data }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  if (!items.length) return null;

  return (
    <section className={styles.stats}>
      <div className={styles.wrap}>
        {items.map((item, index) => (
          <div key={item?.id || index} className={styles.stat}>
            {item?.value ? (
              <strong className={styles.value}>{item.value}</strong>
            ) : null}
            {item?.label ? (
              <span className={styles.label}>{item.label}</span>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
