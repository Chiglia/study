import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuizStore } from '../../areas/test/services/quiz-store';
import { CatalogTest, parseCatalog } from '../../areas/test/services/test-catalog';
import { categoryName } from '../../areas/test/services/quiz-categories';
import { ReviewCatalogService } from '../../areas/review/services/review-catalog.service';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
    selector: 'app-test-catalog',
    imports: [FormsModule, TranslocoDirective, ButtonModule, InputTextModule],
    templateUrl: './test-catalog.html',
    styleUrl: './test-catalog.css',
})
export class TestCatalog {
    readonly store = inject(QuizStore);
    private readonly transloco = inject(TranslocoService);
    private readonly reviewCatalog = inject(ReviewCatalogService);
    readonly tests = signal<CatalogTest[]>([]);
    readonly query = signal('');
    readonly loading = signal(true);
    readonly error = signal('');
    readonly message = signal('');
    readonly added = signal(new Set<string>());
    readonly filtered = computed(() => {
        const query = this.normalize(this.query().trim());
        return this.tests().filter(test => this.normalize([
            test.name, ...test.questions.map(question => categoryName(
                question.category, this.reviewCatalog.lessons(), this.transloco.translate('categories.Generale'),
            )),
        ].join(' ')).includes(query));
    });

    constructor() {
        void this.load();
    }

    async load(): Promise<void> {
        this.loading.set(true);
        this.error.set('');
        try {
            const response = await fetch(new URL('test-catalog.json', document.baseURI));
            if (!response.ok) throw new Error(this.transloco.translate('errors.catalogUnavailable'));
            this.tests.set(parseCatalog(await response.json()));
        } catch {
            this.error.set(this.transloco.translate('errors.catalogLoad'));
        } finally {
            this.loading.set(false);
        }
    }

    add(test: CatalogTest): void {
        if (this.added().has(test.id) || this.store.blocked()) return;
        this.message.set('');
        if (this.store.importTest(test)) {
            this.added.update(ids => new Set([...ids, test.id]));
            this.message.set(this.transloco.translate('catalog.addedMessage', { name: this.store.active()?.name }));
        }
    }

    private normalize(value: string): string {
        return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
    }
}